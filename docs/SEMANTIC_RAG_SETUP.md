# ELEVORA semantic RAG setup

## Architecture

1. Approved ELEVORA knowledge records are split into short, source-labelled chunks.
2. Gemini `gemini-embedding-001` creates document embeddings with `RETRIEVAL_DOCUMENT` and 768 output dimensions.
3. Netlify's server-side function upserts content and vectors into Supabase Postgres using pgvector.
4. For a user question, Gemini creates a `RETRIEVAL_QUERY` embedding with the same model and dimension.
5. Supabase RPC `match_elevora_knowledge` performs cosine-similarity search using pgvector/HNSW.
6. The API returns retrieved excerpts, source labels, URLs, and similarity scores. The consuming assistant must answer only from those excerpts and abstain when evidence is absent.

## Supabase setup

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/202612130001_elevora_semantic_rag.sql`.
3. Confirm the `vector` extension and `elevora_knowledge` table exist.
4. Copy the project URL and service-role key from Project Settings > API. The service-role key is server-only.

## Gemini setup

1. Create a Gemini API key in Google AI Studio.
2. Enable access to the Gemini Developer API for that key.
3. The integration calls `gemini-embedding-001:embedContent` with `RETRIEVAL_DOCUMENT` for ingestion and `RETRIEVAL_QUERY` for search.
4. Both paths explicitly request 768 dimensions; the SQL vector column is also 768 dimensions. Do not change only one side or mix embedding models.

## Netlify environment variables

Configure these in Site configuration > Environment variables (or Project configuration > Environment variables), then trigger a new deploy:

| Variable | Value |
|---|---|
| `ELEVORA_EMBEDDING_API_KEY` | Google AI Studio credential for the existing `gemini-embedding-001` index. An existing manually configured `GEMINI_API_KEY` still works for embeddings when no Gateway base URL is supplied. |
| `SUPABASE_URL` | Supabase project URL, e.g. `https://YOUR_PROJECT_REF.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key; secret, server-side only |
| `ELEVORA_RAG_ADMIN_TOKEN` | A newly generated long random secret used only to authorize corpus ingestion |

Answer generation uses the Gemini SDK's default configuration, which can pick up Netlify AI Gateway automatically when `GEMINI_API_KEY` is not manually configured. The existing embedding model still uses Google directly; Gateway credentials are not sent to that endpoint.

Never put these values in React/Vite `VITE_*` variables, source code, GitHub commits, screenshots, or public API responses. Do not use the Supabase anon key for this server-side operation.

## First-time corpus ingestion

After SQL is applied and the four Netlify variables are saved and deployed, run these from a trusted terminal with `ELEVORA_RAG_ADMIN_TOKEN` exported in your shell. Never paste the literal token into a chat or commit it.

### 1. Dry run (counts only, no embeddings or DB writes)

```bash
curl -sS -X POST "https://elevoraapp.netlify.app/api/v1/knowledge" \
  -H "Authorization: Bearer $ELEVORA_RAG_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"ingest","dryRun":true}'
```

### 2. Real ingest

```bash
curl -sS -X POST "https://elevoraapp.netlify.app/api/v1/knowledge" \
  -H "Authorization: Bearer $ELEVORA_RAG_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"ingest"}'
```

### 3. Paginated ingest (for larger corpora within the ~10s Netlify function limit)

```bash
curl -sS -X POST "https://elevoraapp.netlify.app/api/v1/knowledge" \
  -H "Authorization: Bearer $ELEVORA_RAG_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"ingest","offset":0,"limit":3}'
```

A successful response returns `{ documents, chunks, inserted_or_updated, failed, errors }` along with pagination metadata (`offset`, `limit`, `has_more`, `next_offset`), `model`, and `dimensions`. Re-running ingestion updates existing rows idempotently via `on_conflict=document_id` without creating duplicates.

## Query

```bash
curl -sS "https://elevoraapp.netlify.app/api/v1/knowledge?q=How%20does%20ELEVORA%20score%20essential%20skills"
```

## Security and operational notes

- The service-role key and admin token are only read inside the Netlify Function runtime.
- Public search exposes only the approved ELEVORA corpus, not private CVs, user profiles, or application records.
- The ingestion endpoint is write-protected by a separate admin token. Rotate it if exposed.
- The HNSW cosine index is appropriate for a growing read-heavy corpus; pgvector uses cosine distance and the RPC returns similarity as 1 - distance.
- This change does not embed private user documents or connect the local MCP process to a remote endpoint.
- Semantic retrieval is not the same as generated RAG answers. A generation layer must consume the returned evidence and cite it; do not imply the retrieval endpoint itself writes an answer.
