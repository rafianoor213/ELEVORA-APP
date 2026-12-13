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
| `GEMINI_API_KEY` | Gemini API key from Google AI Studio |
| `SUPABASE_URL` | Supabase project URL, e.g. `https://YOUR_PROJECT_REF.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key; secret, server-side only |
| `ELEVORA_RAG_ADMIN_TOKEN` | A newly generated long random secret used only to authorize corpus ingestion |

Never put these values in React/Vite `VITE_*` variables, source code, GitHub commits, screenshots, or public API responses. Do not use the Supabase anon key for this server-side operation.

## First-time corpus ingestion

After SQL is applied and the four Netlify variables are saved and deployed, run this from a trusted terminal. Replace the site URL and token locally; do not paste the token into a chat or commit it.

```bash
curl -X POST "https://YOUR_SITE.netlify.app/api/v1/knowledge" \
  -H "Authorization: Bearer $ELEVORA_RAG_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"action":"ingest"}'
```

A successful response reports the stored chunk count, model, and dimensions. Re-run ingestion after editing the approved knowledge corpus; upsert by stable document ID updates existing chunks.

## Query

```bash
curl "https://YOUR_SITE.netlify.app/api/v1/knowledge?q=How%20does%20ELEVORA%20score%20essential%20skills"
```

## Security and operational notes

- The service-role key and admin token are only read inside the Netlify Function runtime.
- Public search exposes only the approved ELEVORA corpus, not private CVs, user profiles, or application records.
- The ingestion endpoint is write-protected by a separate admin token. Rotate it if exposed.
- The HNSW cosine index is appropriate for a growing read-heavy corpus; pgvector uses cosine distance and the RPC returns similarity as 1 - distance.
- This change does not embed private user documents or connect the local MCP process to a remote endpoint.
- Semantic retrieval is not the same as generated RAG answers. A generation layer must consume the returned evidence and cite it; do not imply the retrieval endpoint itself writes an answer.
