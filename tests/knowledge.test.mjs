import test from "node:test";
import assert from "node:assert/strict";
import handler, { chunkKnowledge, knowledgeBase } from "../netlify/functions/knowledge.mjs";

const ENV_NAMES = [
  "GEMINI_API_KEY", "GOOGLE_GEMINI_BASE_URL", "NETLIFY_AI_GATEWAY_KEY", "ELEVORA_EMBEDDING_API_KEY",
  "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ELEVORA_RAG_ADMIN_TOKEN"
];
const knowledgeUrl = "https://elevora.test/api/v1/knowledge";

const ingest = (body, headers) => handler(new Request(knowledgeUrl, {
  method: "POST",
  headers,
  body: JSON.stringify({ action: "ingest", ...body })
}));

function withEnv(overrides, fn) {
  const previous = Object.fromEntries(ENV_NAMES.map(name => [name, process.env[name]]));
  for (const name of ENV_NAMES) {
    if (overrides[name] === undefined) delete process.env[name];
    else process.env[name] = overrides[name];
  }
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const name of ENV_NAMES) {
        if (previous[name] === undefined) delete process.env[name];
        else process.env[name] = previous[name];
      }
    });
}

test("approved knowledge is split into stable, source-labelled chunks", () => {
  const chunks = chunkKnowledge([
    { id: "sample", title: "Sample title", content: "A useful source passage.", source: "sample.md", url: "https://example.com" }
  ]);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].document_id, "sample");
  assert.equal(chunks[0].metadata.parent_document_id, "sample");
  assert.equal(chunks[0].url, "https://example.com");
});

test("empty or whitespace-only content produces no empty chunks", () => {
  const chunks = chunkKnowledge([
    { id: "empty", title: "Empty", content: "   \n\t  ", source: "test", url: "https://example.com" }
  ]);
  assert.equal(chunks.length, 0);
});

test("long source passages are split into bounded, overlapping chunks", () => {
  const chunks = chunkKnowledge([
    { id: "long", title: "Long source", content: "Sentence one. ".repeat(180), source: "test", url: "https://example.com" }
  ]);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every(chunk => chunk.content.length > 0 && chunk.content.length <= 1000));
  assert.equal(new Set(chunks.map(chunk => chunk.document_id)).size, chunks.length);
  const firstTail = chunks[0].content.slice(-40);
  assert.ok(chunks[1].content.includes(firstTail), "adjacent chunks should overlap");
});

test("semantic endpoint reports missing configuration rather than pretending to search", async () => {
  await withEnv({}, async () => {
    const response = await handler(new Request(`${knowledgeUrl}?q=career+skills`));
    const payload = await response.json();
    assert.equal(response.status, 503);
    assert.equal(payload.code, "RAG_SETUP_REQUIRED");
    assert.ok(payload.missing_environment_variables.includes("ELEVORA_EMBEDDING_API_KEY"));
    assert.ok(payload.message.includes("ELEVORA_EMBEDDING_API_KEY"));
  });
});

test("knowledge refuses to use injected Gateway credentials as a direct embedding key", async () => {
  await withEnv({
    GEMINI_API_KEY: "test-gateway-placeholder",
    GOOGLE_GEMINI_BASE_URL: "https://gateway.test",
    NETLIFY_AI_GATEWAY_KEY: "test-gateway-placeholder",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
    ELEVORA_RAG_ADMIN_TOKEN: "expected-token"
  }, async () => {
    const response = await handler(new Request(`${knowledgeUrl}?q=career+skills`));
    assert.equal(response.status, 503);
    assert.deepEqual((await response.json()).missing_environment_variables, ["ELEVORA_EMBEDDING_API_KEY"]);
  });
});

test("POST rejects invalid or missing admin bearer token with 401", async () => {
  await withEnv({
    GEMINI_API_KEY: "test-gemini-placeholder",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
    ELEVORA_RAG_ADMIN_TOKEN: "expected-token"
  }, async () => {
    const noHeader = await ingest({});
    assert.equal(noHeader.status, 401);
    const wrongHeader = await ingest({}, { authorization: "Bearer wrong" });
    assert.equal(wrongHeader.status, 401);
  });
});

test("POST dryRun returns counts without calling fetch for embeddings or DB writes", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = async () => {
    fetchCalled = true;
    throw new Error("fetch must not be called during dryRun");
  };

  try {
    await withEnv({
      GEMINI_API_KEY: "test-gemini-placeholder",
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
      ELEVORA_RAG_ADMIN_TOKEN: "expected-token"
    }, async () => {
      const response = await ingest({ dryRun: true }, { authorization: "Bearer expected-token" });
      const payload = await response.json();
      assert.equal(response.status, 200);
      assert.equal(fetchCalled, false);
      assert.equal(payload.success, true);
      assert.equal(payload.dryRun, true);
      assert.equal(payload.documents, knowledgeBase.length);
      assert.ok(payload.chunks >= payload.documents);
      assert.equal(payload.inserted_or_updated, 0);
      assert.equal(payload.failed, 0);
      assert.deepEqual(payload.errors, []);

      const paged = await ingest({ dryRun: true, offset: 1, limit: 2 }, { authorization: "Bearer expected-token" });
      const pagedPayload = await paged.json();
      assert.equal(paged.status, 200);
      assert.equal(pagedPayload.offset, 1);
      assert.equal(pagedPayload.chunks, 2);
      assert.equal(pagedPayload.has_more, true);
      assert.equal(pagedPayload.next_offset, 3);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("POST ingest returns summary shape and continues when a chunk fails without leaking secrets", async () => {
  const originalFetch = globalThis.fetch;
  const vector768 = Array.from({ length: 768 }, () => 0.01);
  let embedCalls = 0;

  globalThis.fetch = async url => {
    const target = String(url);
    if (target.includes(":embedContent")) {
      embedCalls += 1;
      if (embedCalls === 2) {
        return new Response(JSON.stringify({ error: { message: "rate limit test-gemini-placeholder" } }), { status: 429 });
      }
      return new Response(JSON.stringify({ embedding: { values: vector768 } }), { status: 200 });
    }
    if (target.includes("/rest/v1/elevora_knowledge")) {
      return new Response("", { status: 201 });
    }
    throw new Error("Unexpected URL: " + target);
  };

  try {
    await withEnv({
      GEMINI_API_KEY: "test-gemini-placeholder",
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
      ELEVORA_RAG_ADMIN_TOKEN: "expected-token"
    }, async () => {
      const response = await ingest({ offset: 0, limit: 4 }, { authorization: "Bearer expected-token" });
      const payload = await response.json();
      assert.equal(response.status, 200);
      assert.equal(payload.success, false);
      assert.equal(payload.documents, 4);
      assert.equal(payload.chunks, 4);
      assert.equal(payload.inserted_or_updated, 3);
      assert.equal(payload.failed, 1);
      assert.equal(payload.errors.length, 1);
      assert.ok(!payload.errors[0].includes("test-gemini-placeholder"), "errors must not leak secrets");
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
