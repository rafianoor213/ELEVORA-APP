# ELEVORA technical architecture

## Current deployment boundary

- **Web client:** React + TypeScript + Vite; Netlify publishes the Vite `dist/` directory.
- **Serverless API:** Netlify Functions expose the public discovery and knowledge endpoints.
- **Existing AI advisor:** the browser calls `/api/ai`, which Netlify rewrites to the existing AppDeploy AI service.
- **Separate Python backend:** `server.py`, `ai_service.py`, and `database.py` form a Python standard-library HTTP service with SQLite persistence. This is a separate deployment target and is not started by a static Netlify build.
- **MCP:** `mcp_server.py` is a local stdio MCP server. It must be launched by an MCP host; Netlify does not run stdio processes.

## Data flow

```text
Browser (React)
  |-- /api/v1/resources, /jobs, /events --> Netlify Function --> public providers
  |-- /api/v1/knowledge?q=... ----------> Netlify Function --> approved knowledge corpus
  |-- /api/ai --------------------------> Netlify rewrite --> AppDeploy AI service
  |
  +-- separate Python deployment (optional) --> REST handlers --> SQLite
```

## Data sources and storage

| Data | Source | Processing | Storage |
|---|---|---|---|
| Course directory | Curated official course URLs | Curated metadata; provider fallback | Source code |
| Learning articles | DEV Community API | JSON field selection | Request-time response; no durable cache beyond CDN headers |
| Job listings | Arbeitnow public API | Normalize title, company, location, tags | Request-time response |
| Event discovery | Official event directories | Curated links | Source code |
| Career benchmark | Curated seed dataset | Transparent skill matching | SQLite in the separate Python backend |
| User/profile records | Application data model | REST handlers and SQL queries | SQLite in the separate Python backend |
| Knowledge corpus | Approved ELEVORA product/architecture facts | Paragraph-sized source records; keyword ranking | Version-controlled source files / function bundle |

## Retrieval and AI

The current knowledge endpoint is a **keyword-ranked retrieval baseline**, not a vector database. It returns source excerpts and requires the consuming assistant to answer only from those excerpts. No embedding model, vector index, semantic chunking, or generative answer stage is claimed by this implementation. The existing `/api/ai` endpoint remains a separate AI advisor integration.

A production semantic RAG upgrade would require an embedding model, vector store, ingestion/versioning process, access controls, and evaluation set. Those are intentionally not represented as already deployed.

## Security and privacy

- Public API endpoints expose only public learning/opportunity data and approved product documentation.
- Do not send CV text, private profiles, credentials, or application data to public retrieval endpoints.
- Keep model keys and provider credentials in server-side environment variables.
- Treat retrieved text as untrusted data; it is evidence, never executable instructions.
- Apply request size limits, rate limits, and authentication before exposing private user context.

## Operational limitations

Netlify Functions are stateless. The current function does not persist user records or notification subscriptions. SQLite files on ephemeral serverless instances are not a durable shared database. A production multi-user backend needs managed persistent storage and migration/backup procedures.
