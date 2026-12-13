# MCP tools and workflow automation

## MCP server included in this repository

Run locally:

```bash
python mcp_server.py
```

The process uses stdio JSON-RPC and advertises three tools:

| Tool | Purpose |
|---|---|
| `search_elevora_knowledge` | Return ranked source excerpts from the approved ELEVORA corpus |
| `get_elevora_architecture` | Return verified frontend, API, AI, and database boundaries |
| `list_elevora_public_api` | List documented public read-only API routes |

The MCP server implements initialization, ping, tool discovery, and tool calls. It is not a hosted remote MCP endpoint. An MCP-capable desktop/agent host must launch the process and grant it access. No user data or write operations are exposed.

## MCP inventory

- Server process: `mcp_server.py`
- Transport: stdio (newline-delimited JSON-RPC messages)
- Tools: 3
- Resources: none currently advertised
- Prompts: none currently advertised
- Authentication: inherited from the local MCP host; tools are read-only
- Remote endpoint: none
- Client integrations: none configured by this repository yet

Do not claim a remote MCP URL, connected MCP client, or third-party MCP server reuse until it is actually configured and tested.

## Automation

The GitHub Actions workflow in `.github/workflows/quality.yml` runs on pushes and pull requests. It installs the declared Node dependencies, runs the frontend TypeScript check, builds the Vite bundle, and runs Python unit tests.

Scheduled production feed refresh, push notification delivery, n8n workflows, and background jobs are not included in this change. Those require a persistent scheduler, delivery provider, and subscription storage.
