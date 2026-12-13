"""ELEVORA MCP server: stdio JSON-RPC tools over the Model Context Protocol.

Run: python mcp_server.py
This is a local stdio server; it is not hosted by Netlify.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
KNOWLEDGE = [
    {"id": "career-model", "title": "Learn-to-Prove-to-Earn", "source": "README.md",
     "text": "Target career selection, curated market skill analysis, skill-gap identification, learning roadmap, practical capstone, rubric evaluation, demonstrated skills, opportunity matching."},
    {"id": "skill-scoring", "title": "Skill-gap scoring", "source": "ai_service.py and README.md",
     "text": "Matched essential skills contribute 70 percent and matched preferred skills contribute 30 percent. Demonstrated or verified skills provide stronger evidence than in-progress skills. The benchmark is curated for educational use, not a live labor-market census."},
    {"id": "project-rubric", "title": "Project rubric", "source": "ai_service.py",
     "text": "Six criteria scored out of ten: semantic HTML, responsive CSS, JavaScript functionality and state, UX, code organization, completeness and deliverables. Maximum score sixty. Rubric feedback is advisory and does not independently execute or security-audit submitted code."},
    {"id": "events", "title": "Event feed limitations", "source": "CareerToolkit and Netlify function",
     "text": "The current event endpoint provides official event discovery directories, not verified individual seminar dates, schedules, registration status, or availability."},
    {"id": "deployment", "title": "Deployment architecture", "source": "netlify.toml and repository docs",
     "text": "React TypeScript frontend is built with Vite and published from dist on Netlify. Netlify Functions run serverless API routes. Python standard-library backend and SQLite are a separate hosting path; SQLite on ephemeral serverless storage is not durable."},
    {"id": "privacy", "title": "Privacy and AI boundaries", "source": "API implementation",
     "text": "Public APIs must not expose CVs, private profiles, passwords, or application records. CV feedback is advisory, not an ATS guarantee. Never invent candidate experience or credentials. Secrets must stay server-side."}
]

def retrieve(query, limit=4):
    terms = set(re.findall(r"[a-z0-9+#.-]{2,}", query.lower()))
    ranked = []
    for item in KNOWLEDGE:
        words = re.findall(r"[a-z0-9+#.-]{2,}", (item["title"] + " " + item["text"]).lower())
        score = sum(words.count(term) * (3 if term in item["title"].lower() else 1) for term in terms)
        if score:
            ranked.append((score, item))
    ranked.sort(key=lambda pair: pair[0], reverse=True)
    return [{"id": item["id"], "title": item["title"], "source": item["source"],
             "excerpt": item["text"], "relevance_score": score}
            for score, item in ranked[:max(1, min(int(limit), 6))]]

TOOLS = [
    {"name": "search_elevora_knowledge", "description": "Search approved ELEVORA product and architecture knowledge. Returns ranked excerpts and source labels; it does not generate unsupported claims.",
     "inputSchema": {"type": "object", "properties": {"query": {"type": "string", "minLength": 2}, "limit": {"type": "integer", "minimum": 1, "maximum": 6}}, "required": ["query"]}},
    {"name": "get_elevora_architecture", "description": "Return the verified high-level ELEVORA deployment and data architecture.",
     "inputSchema": {"type": "object", "properties": {}}},
    {"name": "list_elevora_public_api", "description": "List documented public read-only API endpoints.",
     "inputSchema": {"type": "object", "properties": {}}}
]

def call_tool(name, args):
    if name == "search_elevora_knowledge":
        results = retrieve(str(args.get("query", "")), args.get("limit", 4))
        return {"results": results, "grounded": bool(results), "note": "No result means the source corpus does not support an answer."}
    if name == "get_elevora_architecture":
        return {"frontend": "React + TypeScript + Vite on Netlify", "serverless_api": "Netlify Functions", "ai_advisor": "Existing AppDeploy /api/ai proxy", "separate_backend": "Python standard-library HTTP server + SQLite", "important_boundary": "The Python/SQLite backend is not automatically deployed by the static Netlify frontend."}
    if name == "list_elevora_public_api":
        return {"endpoints": [
            {"method": "GET", "path": "/api/v1", "purpose": "API index"},
            {"method": "GET", "path": "/api/v1/resources", "purpose": "Curated courses and DEV Community articles"},
            {"method": "GET", "path": "/api/v1/jobs", "purpose": "External Arbeitnow job feed"},
            {"method": "GET", "path": "/api/v1/events", "purpose": "Official event discovery directories"},
            {"method": "GET", "path": "/api/v1/knowledge?q=...", "purpose": "Keyword-ranked source retrieval baseline"}
        ]}
    raise ValueError("Unknown tool: " + name)

def send(message):
    sys.stdout.write(json.dumps(message, separators=(",", ":")) + "\n")
    sys.stdout.flush()

def handle(message):
    method = message.get("method")
    request_id = message.get("id")
    if method == "notifications/initialized" or method == "notifications/cancelled":
        return
    if method == "initialize":
        send({"jsonrpc": "2.0", "id": request_id, "result": {
            "protocolVersion": "2024-11-05",
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "elevora-career-tools", "version": "1.0.0"}
        }})
    elif method == "ping":
        send({"jsonrpc": "2.0", "id": request_id, "result": {}})
    elif method == "tools/list":
        send({"jsonrpc": "2.0", "id": request_id, "result": {"tools": TOOLS}})
    elif method == "tools/call":
        params = message.get("params", {})
        try:
            result = call_tool(params.get("name", ""), params.get("arguments", {}))
            send({"jsonrpc": "2.0", "id": request_id, "result": {
                "content": [{"type": "text", "text": json.dumps(result, ensure_ascii=False)}],
                "isError": False
            }})
        except Exception as exc:
            send({"jsonrpc": "2.0", "id": request_id, "result": {
                "content": [{"type": "text", "text": str(exc)}], "isError": True
            }})
    elif request_id is not None:
        send({"jsonrpc": "2.0", "id": request_id, "error": {"code": -32601, "message": "Method not found"}})

def main():
    for line in sys.stdin:
        try:
            message = json.loads(line)
            if isinstance(message, dict):
                handle(message)
        except Exception as exc:
            send({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": str(exc)}})

if __name__ == "__main__":
    main()
