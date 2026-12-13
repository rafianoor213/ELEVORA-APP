import { handler as knowledgeHandler } from "./knowledge.mjs";

const DEFAULT_GENERATION_MODEL = "gemini-3.5-flash-lite";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const json = (body, statusCode = 200) => ({
  statusCode,
  headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});

export const GROUNDED_SYSTEM_INSTRUCTION = [
  "You are ELEVORA's grounded career and platform assistant.",
  "Answer ONLY from the retrieved evidence passages provided in the user prompt.",
  "Cite each source by its title and URL.",
  "If the retrieved evidence is insufficient or does not address the question, abstain clearly and state that the available evidence is insufficient.",
  "Do not invent qualifications, features, metrics, or external claims."
].join(" ");

export const buildGroundedPrompt = (question, sources, profile = {}) => {
  const formattedSources = sources
    .map((s, idx) => {
      const sim = typeof s.similarity === "number" ? s.similarity.toFixed(3) : String(s.similarity ?? "n/a");
      return [
        `[Source ${idx + 1}]`,
        `Title: ${s.title}`,
        `Source Label: ${s.source}`,
        `URL: ${s.url}`,
        `Similarity: ${sim}`,
        `Excerpt: ${s.excerpt}`
      ].join("\n");
    })
    .join("\n\n");

  const profileNote = profile?.targetRole
    ? `Learner context (use only to frame relevant verified facts, never invent claims): target role = ${String(profile.targetRole)}.\n\n`
    : "";

  return [
    "Instructions: Answer ONLY from the retrieved evidence below. Cite source titles and URLs. If the evidence is insufficient to answer the question, abstain and say the evidence is insufficient.",
    "",
    profileNote + `User Question: ${question}`,
    "",
    "Retrieved Evidence:",
    formattedSources
  ].join("\n");
};

const sanitizeMessage = error => {
  let msg = error instanceof Error ? error.message : String(error || "Provider error");
  for (const secret of [process.env.GEMINI_API_KEY, process.env.SUPABASE_SERVICE_ROLE_KEY, process.env.ELEVORA_RAG_ADMIN_TOKEN, process.env.SUPABASE_URL]) {
    if (secret && secret.trim() && msg.includes(secret.trim())) {
      msg = msg.split(secret.trim()).join("[redacted]");
    }
  }
  return msg.replace(/([?&]key=)[^&\s]+/gi, "$1[redacted]");
};

const callGemini = async (promptText, systemInstruction) => {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const model = (process.env.GEMINI_MODEL || DEFAULT_GENERATION_MODEL).trim() || DEFAULT_GENERATION_MODEL;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY configuration.");
  }

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: "user", parts: [{ text: promptText }] }]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Model "${model}" was not found (404). Update GEMINI_MODEL (for example, gemini-3.5-flash-lite).`);
    }
    throw new Error(`Gemini generation failed (${response.status}): ${data.error?.message || "provider error"}`);
  }
  const text = data.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
  if (!text) {
    throw new Error("Gemini returned an empty answer.");
  }
  return { text, model };
};

export const handler = async event => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  if (event.httpMethod !== "POST") return json({ success: false, error: "Method not allowed. Use POST." }, 405);

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return json({ success: false, error: "Request body must be valid JSON." }, 400);
  }

  const question = String(body.question ?? body.prompt ?? "").trim();
  if (question.length < 2 || question.length > 2000) {
    return json({ success: false, error: "Provide a question between 2 and 2000 characters." }, 400);
  }

  const rawParams = new URLSearchParams(event.rawQuery || "");
  const debug = rawParams.get("debug") === "1" || body.debug === true;

  const retrievalRes = await knowledgeHandler({
    httpMethod: "GET",
    rawQuery: new URLSearchParams({ q: question }).toString()
  });

  let retrieval;
  try {
    retrieval = JSON.parse(retrievalRes.body || "{}");
  } catch {
    retrieval = {};
  }

  if (retrievalRes.statusCode !== 200 || retrieval.success === false) {
    return json(
      {
        success: false,
        code: retrieval.code || "RETRIEVAL_ERROR",
        error: retrieval.error || retrieval.message || "Knowledge retrieval failed.",
        ...(retrieval.missing_environment_variables
          ? { missing_environment_variables: retrieval.missing_environment_variables }
          : {})
      },
      retrievalRes.statusCode || 502
    );
  }

  const sources = Array.isArray(retrieval.sources) ? retrieval.sources : [];
  if (!retrieval.grounded || sources.length === 0) {
    return json({
      success: true,
      grounded: false,
      abstained: true,
      answer:
        "I don't have enough verified ELEVORA evidence to answer that question. Try asking about ELEVORA's Learn-to-Prove-to-Earn model, skill-gap scoring, project rubric, learning resources, job/event feeds, or privacy and deployment architecture.",
      sources: [],
      ...(debug ? { debug: { query: question, retrieved_count: 0, chunks: [] } } : {})
    });
  }

  const promptText = buildGroundedPrompt(question, sources, body.profile);
  try {
    const generated = await callGemini(promptText, GROUNDED_SYSTEM_INSTRUCTION);
    return json({
      success: true,
      grounded: true,
      abstained: false,
      model: generated.model,
      answer: generated.text,
      sources,
      ...(debug
        ? {
            debug: {
              query: question,
              retrieved_count: sources.length,
              chunks: sources.map(s => ({
                id: s.id,
                title: s.title,
                similarity: s.similarity,
                excerpt: s.excerpt
              }))
            }
          }
        : {})
    });
  } catch (error) {
    return json({ success: false, error: sanitizeMessage(error) }, 502);
  }
};
