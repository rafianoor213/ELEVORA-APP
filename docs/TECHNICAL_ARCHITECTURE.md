# ELEVORA technical architecture

## Deployment boundary
- React + TypeScript + Vite frontend is published from `dist/` on Netlify.
- Netlify Functions expose public APIs and semantic retrieval.
- Existing `/api/ai` rewrites to the AppDeploy AI service.
- Semantic retrieval calls Gemini embeddings and Supabase Postgres/pgvector.
- `server.py`, `ai_service.py`, and `database.py` form a separate Python/SQLite backend requiring separate hosting.
- `mcp_server.py` is a local stdio MCP server; no remote endpoint/client is configured.

## Semantic RAG data flow
```text
Browser -> /api/v1/knowledge?q=...
       -> Netlify Function -> Gemini RETRIEVAL_QUERY embedding
                          -> Supabase RPC -> pgvector cosine search
       -> source-labelled excerpts + similarity scores

Protected ingestion:
Admin POST -> Netlify Function -> Gemini RETRIEVAL_DOCUMENT embeddings
                           -> Supabase upsert -> HNSW index
```

## Data and storage
Approved public ELEVORA product and architecture passages are split into short source-labelled chunks. Gemini `gemini-embedding-001` creates 768-dimensional vectors. Documents use `RETRIEVAL_DOCUMENT`; queries use `RETRIEVAL_QUERY`. Supabase pgvector stores vectors in Postgres; an HNSW cosine index supports lookup through `match_elevora_knowledge`. Each chunk retains stable ID, title, source label, URL, and parent/chunk metadata.

The endpoint returns evidence and provenance, not an AI-generated answer. A separate generation step must use only returned evidence and abstain when it is insufficient.

## Security
- Public retrieval is limited to approved public knowledge.
- Ingestion requires `ELEVORA_RAG_ADMIN_TOKEN`.
- Gemini API key and Supabase service-role key are server-side Netlify variables only.
- RLS is enabled; anon/authenticated access is revoked for the knowledge table and RPC.
- Never ingest private CVs, profiles, passwords, or application records into this public corpus.

## Current limitations
The corpus is curated and small. The local MCP server is not connected to Supabase by this change. The separate SQLite backend is not automatically deployed by Netlify.
