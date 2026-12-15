import { createHash, timingSafeEqual } from "node:crypto";

const MODEL = "gemini-embedding-001";
const DIMENSIONS = 768;
const THRESHOLD = 0.28;
const MAX_CHUNK_CHARS = 900;
const CHUNK_OVERLAP = 150;
const INGEST_BATCH_SIZE = 3;

export const knowledgeBase = [
  { id: "career-learn-prove-earn", title: "ELEVORA Learn-to-Prove-to-Earn model", source: "ELEVORA product documentation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "ELEVORA guides learners through target career selection, market skill analysis, skill-gap identification, a personalized learning roadmap, practical capstone work, rubric evaluation, demonstrated skill profiles, and opportunity matching. Skill readiness is based on transparent matching and evidence of completed projects." },
  { id: "career-skill-gap", title: "Skill-gap scoring model", source: "ai_service.py and README.md", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The documented skill match formula weights matched essential skills at 70 percent and matched preferred skills at 30 percent. Career readiness additionally considers demonstrated skills. A skill marked demonstrated or verified is stronger evidence than a skill merely marked in progress. The benchmark dataset is curated for educational analysis and must not be presented as a live labor-market census." },
  { id: "project-evaluation", title: "Project evaluation rubric", source: "ai_service.py", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "ELEVORA project evaluation uses six criteria: HTML structure and semantic quality, CSS styling and responsiveness, JavaScript functionality and state, user interaction and UX polish, code organization and best practices, and overall completeness and deliverables. Each criterion is scored out of ten for a maximum of sixty. Automated feedback is advisory and submitted artifacts are not independently executed or security-audited by this rubric." },
  { id: "learning-resources", title: "Learning resource discovery", source: "CareerToolkit and /api/v1/resources", url: "https://elevoraapp.netlify.app/", content: "The Career Toolkit links to freeCodeCamp, The Odin Project, Harvard CS50, Microsoft Learn, Google Skillshop, and Khan Academy Computing. The resource API also requests recent JavaScript articles from DEV Community and falls back to the curated course list when that provider is unavailable." },
  { id: "opportunities-and-events", title: "Opportunity and event feeds", source: "CareerToolkit and /api/v1/jobs, /api/v1/events", url: "https://elevoraapp.netlify.app/", content: "The job endpoint retrieves public listings from Arbeitnow and reports provider availability. The event endpoint currently returns official discovery directories such as GDG Events, Microsoft Reactor, AWS Events, Google Developer Events, and Devpost. It does not currently verify individual seminar dates, registration availability, or event schedules." },
  { id: "privacy-and-ai", title: "Privacy and AI boundaries", source: "ELEVORA API implementation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The public developer API is read-only and must not expose private user profiles, CV text, passwords, or application records. CV comparison is advisory, not an ATS guarantee. AI responses should not invent qualifications, experience, metrics, or achievements. Secrets belong in server-side environment variables and must never be placed in frontend bundles." },
  { id: "deployment-architecture", title: "Deployment architecture", source: "netlify.toml and repository documentation", url: "https://github.com/rafianoor213/ELEVORA-APP", content: "The React and TypeScript frontend is built with Vite and published from dist on Netlify. Netlify Functions provide serverless public API routes. The Python standard-library HTTP server and SQLite database are a separate backend deployment path and are not automatically hosted by a static Netlify site. SQLite on ephemeral serverless storage is not a durable production database." }
];

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization" };
const json = (body, status = 200) => Response.json(body, { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export const chunkKnowledge = docs => docs.flatMap(doc => {
  const text = String(doc.content || "").replace(/\s+/g, " ").trim();
  if (!text) return [];
  const chunks = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    let end = Math.min(text.length, start + MAX_CHUNK_CHARS);
    if (end < text.length) {
      const sentenceBoundary = text.lastIndexOf(". ", end);
      if (sentenceBoundary > start + Math.floor(MAX_CHUNK_CHARS * 0.5)) {
        end = sentenceBoundary + 1;
      } else {
        const wordBoundary = text.lastIndexOf(" ", end);
        if (wordBoundary > start + Math.floor(MAX_CHUNK_CHARS * 0.6)) {
          end = wordBoundary;
        }
      }
    }

    const content = text.slice(start, end).trim();
    if (content) {
      const contentHash = createHash("sha256").update(content, "utf8").digest("hex").slice(0, 16);
      chunks.push({
        document_id: index === 0 ? doc.id : `${doc.id}-${index}`,
        title: doc.title,
        content,
        source: doc.source,
        url: doc.url,
        metadata: {
          parent_document_id: doc.id,
          chunk_index: index,
          content_hash: contentHash
        }
      });
      index += 1;
    }

    if (end >= text.length) break;

    let nextStart = Math.max(start + 1, end - CHUNK_OVERLAP);
    if (nextStart < end && text[nextStart] !== " " && text[nextStart - 1] !== " ") {
      const nextSpace = text.indexOf(" ", nextStart);
      if (nextSpace !== -1 && nextSpace < end) {
        nextStart = nextSpace + 1;
      }
    }
    start = nextStart;
  }

  return chunks;
});

const embeddingKey = () => {
  const dedicatedKey = (process.env.ELEVORA_EMBEDDING_API_KEY || "").trim();
  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const gatewayKey = (process.env.NETLIFY_AI_GATEWAY_KEY || "").trim();
  const legacyKey = process.env.GOOGLE_GEMINI_BASE_URL ? "" : geminiKey;
  const key = dedicatedKey || legacyKey;
  return key === gatewayKey ? "" : key;
};

const env = () => ({
  gemini: embeddingKey(),
  url: (process.env.SUPABASE_URL || "").trim().replace(/\/$/, ""),
  service: (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim(),
  admin: (process.env.ELEVORA_RAG_ADMIN_TOKEN || "").trim()
});
const missingEnv = c => Object.entries({
  ELEVORA_EMBEDDING_API_KEY: c.gemini,
  SUPABASE_URL: c.url,
  SUPABASE_SERVICE_ROLE_KEY: c.service,
  ELEVORA_RAG_ADMIN_TOKEN: c.admin
}).filter(([, value]) => !value).map(([key]) => key);

const sanitizeError = (chunkId, error) => {
  const c = env();
  let msg = error instanceof Error ? error.message : String(error || "Unknown error");
  for (const secret of [c.gemini, c.service, c.admin, c.url]) {
    if (secret && msg.includes(secret)) {
      msg = msg.split(secret).join("[redacted]");
    }
  }
  msg = msg.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").replace(/([?&]key=)[^&\s]+/gi, "$1[redacted]");
  if (msg.length > 160) msg = msg.slice(0, 157) + "...";
  return `${chunkId}: ${msg}`;
};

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
  let targetUrl;
  try {
    const parsed = new URL(c.url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Invalid protocol");
    targetUrl = new URL(path, parsed.origin + "/").toString();
  } catch {
    throw new Error("Invalid SUPABASE_URL configuration: expected a valid https:// Supabase project URL.");
  }
  const response = await fetch(targetUrl, {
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

const isAdmin = request => {
  const expected = env().admin;
  if (!expected) return false;
  const header = request.headers.get("authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!supplied) return false;
  const expectedDigest = createHash("sha256").update(expected, "utf8").digest();
  const suppliedDigest = createHash("sha256").update(supplied, "utf8").digest();
  return timingSafeEqual(expectedDigest, suppliedDigest);
};

const ingestChunk = async chunk => {
  const embedding = await embed(chunk.title + "\n" + chunk.content, "RETRIEVAL_DOCUMENT", chunk.title);
  await supabase("/rest/v1/elevora_knowledge?on_conflict=document_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ ...chunk, embedding, embedding_model: MODEL })
  });
};

const ingest = async ({ offset = 0, limit, dryRun = false } = {}) => {
  const allChunks = chunkKnowledge(knowledgeBase);
  const start = Math.min(offset, allChunks.length);
  const end = limit === undefined ? allChunks.length : Math.min(start + limit, allChunks.length);
  const selected = allChunks.slice(start, end);
  const documents = new Set(selected.map(chunk => chunk.metadata.parent_document_id)).size;
  const hasMore = end < allChunks.length;
  const nextOffset = hasMore ? end : null;

  if (dryRun) {
    return {
      dryRun: true,
      documents,
      chunks: selected.length,
      inserted_or_updated: 0,
      failed: 0,
      errors: [],
      offset: start,
      limit: limit ?? selected.length,
      total_documents: knowledgeBase.length,
      total_chunks: allChunks.length,
      has_more: hasMore,
      next_offset: nextOffset,
      model: MODEL,
      dimensions: DIMENSIONS
    };
  }

  let insertedOrUpdated = 0;
  let failed = 0;
  const errors = [];

  for (let i = 0; i < selected.length; i += INGEST_BATCH_SIZE) {
    const batch = selected.slice(i, i + INGEST_BATCH_SIZE);
    const results = await Promise.allSettled(batch.map(chunk => ingestChunk(chunk)));
    results.forEach((result, idx) => {
      if (result.status === "fulfilled") {
        insertedOrUpdated += 1;
      } else {
        failed += 1;
        errors.push(sanitizeError(batch[idx].document_id, result.reason));
      }
    });
  }

  return {
    dryRun: false,
    documents,
    chunks: selected.length,
    inserted_or_updated: insertedOrUpdated,
    failed,
    errors,
    offset: start,
    limit: limit ?? selected.length,
    total_documents: knowledgeBase.length,
    total_chunks: allChunks.length,
    has_more: hasMore,
    next_offset: nextOffset,
    model: MODEL,
    dimensions: DIMENSIONS
  };
};

const search = async (query, limit) => {
  const vector = await embed(query, "RETRIEVAL_QUERY");
  const rows = await supabase("/rest/v1/rpc/match_elevora_knowledge", {
    method: "POST",
    body: JSON.stringify({ query_embedding: vector, match_threshold: THRESHOLD, match_count: limit })
  });
  return Array.isArray(rows) ? rows : [];
};

export default async request => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const c = env();
  const missing = missingEnv(c);
  if (missing.length) {
    return json({
      success: false,
      code: "RAG_SETUP_REQUIRED",
      message: "Missing required server-side environment variable(s): " + missing.join(", ") + ". Apply the Supabase migration and configure them in Netlify.",
      missing_environment_variables: missing
    }, 503);
  }

  if (request.method === "POST") {
    if (!isAdmin(request)) return json({ success: false, error: "Unauthorized" }, 401);
    let body;
    try { body = JSON.parse(await request.text() || "{}"); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
    if (body.action !== "ingest") return json({ error: "Use action=ingest." }, 400);

    const dryRun = Boolean(body.dryRun);
    let offset = 0;
    if (body.offset !== undefined) {
      const parsedOffset = Number(body.offset);
      if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
        return json({ error: "offset must be a non-negative integer." }, 400);
      }
      offset = parsedOffset;
    }

    let limit;
    if (body.limit !== undefined) {
      const parsedLimit = Number(body.limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return json({ error: "limit must be an integer between 1 and 50." }, 400);
      }
      limit = parsedLimit;
    }

    const summary = await ingest({ offset, limit, dryRun });
    return json({
      success: summary.failed === 0,
      action: "ingest",
      ...summary,
      completed_at: new Date().toISOString()
    });
  }

  if (request.method !== "GET") return json({ error: "Method not allowed. Use GET or POST." }, 405);
  const params = new URL(request.url).searchParams;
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
  } catch (error) { return json({ success: false, error: sanitizeError("search", error) }, 502); }
};
