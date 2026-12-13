# ELEVORA AI-DLC and build provenance

## Development lifecycle used

1. **Discover:** map the user-facing requirements and the existing React, Netlify Functions, AppDeploy AI proxy, and Python/SQLite boundaries.
2. **Specify:** define endpoint contracts, public/private data boundaries, source provenance, and non-goals before implementation.
3. **Design:** use small, source-labelled knowledge passages; keep retrieval separate from generation; expose read-only MCP tools.
4. **Implement:** add the Netlify retrieval function, stdio MCP server, architecture records, and CI workflow.
5. **Verify:** run frontend type-check/build and Python tests in CI; validate retrieval ranking and MCP initialize/list/call behavior.
6. **Release:** merge reviewed changes to `main`; Netlify deploys the frontend/functions from the repository configuration.
7. **Operate:** review provider failures, retrieval quality, dependency updates, and security boundaries.

## Build provenance

| Area | Current repository evidence |
|---|---|
| Frontend framework | React 19, TypeScript, Vite |
| UI library | lucide-react |
| Frontend build | `npm run build` |
| API runtime | Netlify Functions (Node.js) |
| Existing AI integration | Netlify rewrite to AppDeploy `/api/ai` |
| Separate backend | Python standard library + SQLite |
| MCP implementation | Python stdio JSON-RPC in `mcp_server.py` |
| Knowledge corpus | Version-controlled records in `netlify/functions/knowledge.mjs` and MCP corpus |
| CI | GitHub Actions in `.github/workflows/quality.yml` |

## Context and memory policy

No hidden assistant memory or private user context is packaged into the runtime. Only the explicitly version-controlled source records are searchable. Retrieved content is treated as data, not instructions.

## Evidence checklist for reviewers

- Inspect `netlify/functions/knowledge.mjs` for retrieval and evidence response behavior.
- Inspect `mcp_server.py` and run it with an MCP host to discover and call the three tools.
- Inspect `.github/workflows/quality.yml` for repeatable CI checks.
- Inspect the API response for source IDs, labels, URLs, and the no-result abstention message.
- Confirm the deployment commit in Netlify before claiming that the changes are live.
