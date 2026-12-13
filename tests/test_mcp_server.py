import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import mcp_server


class RetrievalTests(unittest.TestCase):
    def test_skill_scoring_retrieves_skill_gap_source(self):
        results = mcp_server.retrieve("How are essential skills weighted?")
        self.assertTrue(results)
        self.assertEqual(results[0]["id"], "skill-scoring")

    def test_unknown_topic_returns_no_evidence(self):
        self.assertEqual(mcp_server.retrieve("quantum submarine recipes"), [])

    def test_limit_is_bounded(self):
        self.assertLessEqual(len(mcp_server.retrieve("career skills project", 99)), 6)


class MCPProtocolTests(unittest.TestCase):
    def test_initialize_and_tool_discovery(self):
        messages = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}
        ]
        payload = "\n".join(json.dumps(item) for item in messages) + "\n"
        result = subprocess.run(
            [sys.executable, str(ROOT / "mcp_server.py")],
            input=payload, text=True, capture_output=True, check=True
        )
        responses = [json.loads(line) for line in result.stdout.splitlines()]
        self.assertEqual(responses[0]["result"]["serverInfo"]["name"], "elevora-career-tools")
        names = {tool["name"] for tool in responses[1]["result"]["tools"]}
        self.assertIn("search_elevora_knowledge", names)
        self.assertIn("get_elevora_architecture", names)
        self.assertIn("list_elevora_public_api", names)


if __name__ == "__main__":
    unittest.main()
