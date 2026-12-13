# ELEVORA MCP tools and workflow automation

## Local MCP server
Run `python mcp_server.py` from the repository. It uses stdio JSON-RPC and exposes three read-only tools: `search_elevora_knowledge`, `get_elevora_architecture`, and `list_elevora_public_api`.

## Current integration status
- Transport: stdio.
- Tools: 3.
- Resources/prompts: none advertised.
- Remote MCP endpoint: none.
- Connected MCP client: none configured.
- The local MCP server still searches its bundled reference corpus; it does not yet call Supabase semantic search.

## Workflow automation
GitHub Actions runs frontend build and backend/MCP tests. The approved knowledge corpus can be re-ingested through the protected Netlify endpoint after source changes. Scheduled ingestion, n8n workflows, production push notifications, and background jobs are not included.
