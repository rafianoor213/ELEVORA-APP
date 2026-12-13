import test from "node:test";
import assert from "node:assert/strict";
import { chunkKnowledge, handler } from "../netlify/functions/knowledge.mjs";

test("approved knowledge is split into stable, source-labelled chunks", () => {
  const chunks = chunkKnowledge([
    { id: "sample", title: "Sample title", content: "A useful source passage.", source: "sample.md", url: "https://example.com" }
  ]);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].document_id, "sample");
  assert.equal(chunks[0].metadata.parent_document_id, "sample");
  assert.equal(chunks[0].url, "https://example.com");
});

test("long source passages are split into bounded chunks", () => {
  const chunks = chunkKnowledge([
    { id: "long", title: "Long source", content: "Sentence one. ".repeat(180), source: "test", url: "https://example.com" }
  ]);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every(chunk => chunk.content.length <= 1000));
  assert.equal(new Set(chunks.map(chunk => chunk.document_id)).size, chunks.length);
});

test("semantic endpoint reports missing configuration rather than pretending to search", async () => {
  const names = ["GEMINI_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ELEVORA_RAG_ADMIN_TOKEN"];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  for (const name of names) delete process.env[name];
  try {
    const response = await handler({ httpMethod: "GET", rawQuery: "q=career+skills" });
    const payload = JSON.parse(response.body);
    assert.equal(response.statusCode, 503);
    assert.equal(payload.code, "RAG_SETUP_REQUIRED");
    assert.ok(payload.missing_environment_variables.includes("GEMINI_API_KEY"));
  } finally {
    for (const name of names) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});
