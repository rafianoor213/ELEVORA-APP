const MODEL = "gemini-embedding-001";
const DIMENSIONS = 768;
const THRESHOLD = 0.28;

const knowledgeBase = [
  { id: "career-learn-prove-earn", title: "ELEVORA Learn-to-Prove-to-Earn model", source: "ELEVORA product documentation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "ELEVORA guides learners through target career selection, market skill analysis, skill-gap identification, a personalized learning roadmap, practical capstone work, rubric evaluation, demonstrated skill profiles, and opportunity matching. Skill readiness is based on transparent matching and evidence of completed projects." },
  { id: "career-skill-gap", title: "Skill-gap scoring model", source: "ai_service.py and README.md", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The documented skill match formula weights matched essential skills at 70 percent and matched preferred skills at 30 percent. Career readiness additionally considers demonstrated skills. A skill marked demonstrated or verified is stronger evidence than a skill merely marked in progress. The benchmark dataset is curated for educational analysis and must not be presented as a live labor-market census." },
  { id: "project-evaluation", title: "Project evaluation rubric", source: "ai_service.py", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "ELEVORA project evaluation uses six criteria: HTML structure and semantic quality, CSS styling and responsiveness, JavaScript functionality and state, user interaction and UX polish, code organization and best practices, and overall completeness and deliverables. Each criterion is scored out of ten for a maximum of sixty. Automated feedback is advisory and submitted artifacts are not independently executed or security-audited by this rubric." },
  { id: "learning-resources", title: "Learning resource discovery", source: "CareerToolkit and /api/v1/resources", url: "https://elevoraapp.netlify.app/", content: "The Career Toolkit links to freeCodeCamp, The Odin Project, Harvard CS50, Microsoft Learn, Google Skillshop, and Khan Academy Computing. The resource API also requests recent JavaScript articles from DEV Community and falls back to the curated course list when that provider is unavailable." },
  { id: "opportunities-and-events", title: "Opportunity and event feeds", source: "CareerToolkit and /api/v1/jobs, /api/v1/events", url: "https://elevoraapp.netlify.app/", content: "The job endpoint retrieves public listings from Arbeitnow and reports provider availability. The event endpoint currently returns official discovery directories such as GDG Events, Microsoft Reactor, AWS Events, Google Developer Events, and Devpost. It does not currently verify individual seminar dates, registration availability, or event schedules." },
  { id: "privacy-and-ai", title: "Privacy and AI boundaries", source: "ELEVORA API implementation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The public developer API is read-only and must not expose private user profiles, CV text, passwords, or application records. CV comparison is advisory, not an ATS guarantee. AI responses should not invent qualifications, experience, metrics, or achievements. Secrets belong in server-side environment variables and must never be placed in frontend bundles." },
  { id: "deployment-architecture", title: "Deployment architecture", source: "netlify.toml and repository documentation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The React and TypeScript frontend is built with Vite and published from dist on Netlify. Netlify Functions provide serverless public API routes. The Python standard-library HTTP server and SQLite database are a separate backend deployment path and are not automatically hosted by a static Netlify site. SQLite on ephemeral serverless storage is not a durable production database." }
];

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization" };
const json = (body, statusCode = 200) => ({ statusCode, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, body: JSON.stringify(body) });

export const chunkKnowledge = docs => docs.flatMap(doc => {
  const text = doc.content.replace(/\s+/g, " ").trim();
  const chunks = [];
  let remaining = text, index = 0;
  while (remaining) {
    let end = Math.min(1000, remaining.length);
    if (end < remaining.length) {
      const boundary = remaining.lastIndexOf(". ", end);
      if (boundary > 500) end = boundary + 1;
    }
    chunks.push({
      document_id: index === 0 ? doc.id : doc.id + "-" + index,
      title: doc.title,
      content: remaining.slice(0, end).trim(),
      source: doc.source,
      url: doc.url,
      metadata: { parent_document_id: doc.id, chunk_index: index }
    });
    remaining = remaining.slice(end).trim();
    index += 1;
  }
  return chunks;
});

const env = () => ({
  gemini: process.env.GEMINI_API_KEY,
  url: process.env.SUPABASE_URL?.replace(/\/$/, ""),
  service: process.env.SUPABASE_SERVICE_ROLE_KEY,
  admin: process.env.ELEVORA_RAG_ADMIN_TOKEN
});
const missingEnv = c => Object.entries({
  GEMINI_API_KEY: c.gemini,
  SUPABASE_URL: c.url,
  SUPABASE_SERVICE_ROLE_KEY: c.service,
  ELEVORA_RAG_ADMIN_TOKEN: c.admin
}).filter(([, value]) => !value).map(([key]) => key);

const embed = async (text, taskType, title) => {
  const c = env();
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":embedContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": c.gemini },
    body: JSON.stringify({
      content: { parts: [{ text }] },
      taskType,
      ...(title ? { title } : {}),
      outputDimensionality: DIMENSIONS
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Gemini embedding request failed (" + response.status + "): " + (data.error?.message || "provider error"));
  const values = data.embedding?.values;
  if (!Array.isArray(values) || values.length !== DIMENSIONS) throw new Error("Gemini returned an unexpected embedding dimension.");
  return values;
};

const supabase = async (path, options = {}) => {
  const c = env();
  const response = await fetch(c.url + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      apikey: c.service,
      Authorization: "Bearer " + c.service,
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Supabase request failed (" + response.status + "): " + (data.message || data.error || "database error"));
  return data;
};

const isAdmin = event => {
  const expected = env().admin || "";
  const header = event.headers?.authorization || event.headers?.Authorization || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!expected || supplied.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < supplied.length; i += 1) diff |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
};

const ingest = async () => {
  const chunks = chunkKnowledge(knowledgeBase);
  for (const chunk of chunks) {
    const embedding = await embed(chunk.title + "\n" + chunk.content, "RETRIEVAL_DOCUMENT", chunk.title);
    await supabase("/rest/v1/elevora_knowledge?on_conflict=document_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ ...chunk, embedding, embedding_model: MODEL })
    });
  }
  return { stored: chunks.length, model: MODEL, dimensions: DIMENSIONS };
};

const search = async (query, limit) => {
  const vector = await embed(query, "RETRIEVAL_QUERY");
  const rows = await supabase("/rest/v1/rpc/match_elevora_knowledge", {
    method: "POST",
    body: JSON.stringify({ query_embedding: vector, match_threshold: THRESHOLD, match_count: limit })
  });
  return Array.isArray(rows) ? rows : [];
};

export const handler = async event => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors, body: "" };
  const c = env();
  const missing = missingEnv(c);
  if (missing.length) return json({ success: false, code: "RAG_SETUP_REQUIRED", message: "Apply the Supabase migration and configure server-side environment variables.", missing_environment_variables: missing }, 503);

  if (event.httpMethod === "POST") {
    if (!isAdmin(event)) return json({ success: false, error: "Unauthorized" }, 401);
    let body;
    try { body = JSON.parse(event.body || "{}"); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
    if (body.action !== "ingest") return json({ error: "Use action=ingest." }, 400);
    try { return json({ success: true, action: "ingest", ...await ingest(), completed_at: new Date().toISOString() }); }
    catch (error) { return json({ success: false, error: error.message }, 502); }
  }

  if (event.httpMethod !== "GET") return json({ error: "Method not allowed. Use GET or POST." }, 405);
  const params = new URLSearchParams(event.rawQuery || "");
  const query = (params.get("q") || "").trim();
  if (query.length < 2 || query.length > 1000) return json({ error: "Provide a query between 2 and 1000 characters." }, 400);
  const limit = Math.max(1, Math.min(8, Number(params.get("limit")) || 5));
  try {
    const rows = await search(query, limit);
    return json({
      success: true,
      retrieval: "Gemini semantic embeddings + Supabase pgvector cosine similarity",
      embedding_model: MODEL,
      embedding_dimensions: DIMENSIONS,
      generated_at: new Date().toISOString(),
      query,
      grounded: rows.length > 0,
      answer: rows.length ? "Answer using only the retrieved evidence. Cite each source title and URL; abstain when evidence is insufficient." : "No sufficiently similar ELEVORA source was found. Do not invent an answer.",
      sources: rows.map(row => ({ id: row.document_id, title: row.title, source: row.source, url: row.url, excerpt: row.content, similarity: Number(row.similarity) }))
    });
  } catch (error) { return json({ success: false, error: error.message }, 502); }
};
