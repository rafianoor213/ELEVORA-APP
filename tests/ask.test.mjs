import test from "node:test";
import assert from "node:assert/strict";
import { buildGroundedPrompt, handler } from "../netlify/functions/ask.mjs";

const ENV_NAMES = ["GEMINI_API_KEY", "GEMINI_MODEL", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ELEVORA_RAG_ADMIN_TOKEN"];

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

test("buildGroundedPrompt includes retrieved source titles, URLs, excerpts, and abstention instruction", () => {
  const prompt = buildGroundedPrompt("How does ELEVORA score skills?", [
    {
      id: "career-skill-gap",
      title: "Skill-gap scoring model",
      source: "ai_service.py",
      url: "https://github.com/rafianoor213/ELEVORA-APP",
      excerpt: "Essential skills are weighted 70 percent and preferred skills 30 percent.",
      similarity: 0.8421
    }
  ]);

  assert.ok(prompt.includes("Answer ONLY from the retrieved evidence"));
  assert.ok(prompt.includes("Cite source titles and URLs"));
  assert.ok(prompt.includes("abstain"));
  assert.ok(prompt.includes("Skill-gap scoring model"));
  assert.ok(prompt.includes("https://github.com/rafianoor213/ELEVORA-APP"));
  assert.ok(prompt.includes("Essential skills are weighted 70 percent"));
});

test("ask handler retrieves sources, passes them into Gemini prompt, and returns { answer, sources } with debug chunks", async () => {
  const originalFetch = globalThis.fetch;
  const vector768 = Array.from({ length: 768 }, () => 0.02);
  let capturedGenerationBody = null;

  let capturedUrl = "";

  globalThis.fetch = async (url, init) => {
    const target = String(url);
    if (target.includes(":embedContent")) {
      return new Response(JSON.stringify({ embedding: { values: vector768 } }), { status: 200 });
    }
    if (target.includes("/rest/v1/rpc/match_elevora_knowledge")) {
      return new Response(
        JSON.stringify([
          {
            document_id: "career-skill-gap",
            title: "Skill-gap scoring model",
            source: "ai_service.py and README.md",
            url: "https://github.com/rafianoor213/ELEVORA-APP",
            content: "Matched essential skills are weighted at 70 percent and preferred skills at 30 percent.",
            similarity: 0.81
          }
        ]),
        { status: 200 }
      );
    }
    if (target.includes(":generateContent")) {
      capturedUrl = target;
      capturedGenerationBody = JSON.parse(String(init?.body || "{}"));
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: "ELEVORA weights essential skills at 70% and preferred skills at 30% (Skill-gap scoring model: https://github.com/rafianoor213/ELEVORA-APP)."
                  }
                ]
              }
            }
          ]
        }),
        { status: 200 }
      );
    }
    throw new Error("Unexpected URL: " + target);
  };

  try {
    await withEnv(
      {
        GEMINI_API_KEY: "test-gemini-placeholder",
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
        ELEVORA_RAG_ADMIN_TOKEN: "test-admin-placeholder"
      },
      async () => {
        const response = await handler({
          httpMethod: "POST",
          rawQuery: "debug=1",
          body: JSON.stringify({ question: "How does ELEVORA score essential skills?" })
        });
        const payload = JSON.parse(response.body);
        assert.equal(response.statusCode, 200);
        assert.equal(payload.grounded, true);
        assert.equal(payload.abstained, false);
        assert.equal(payload.model, "gemini-3.5-flash-lite");
        assert.ok(capturedUrl.includes("/models/gemini-3.5-flash-lite:generateContent"));
        assert.equal(payload.sources.length, 1);
        assert.equal(payload.sources[0].title, "Skill-gap scoring model");
        assert.ok(payload.answer.includes("70%"));
        assert.equal(payload.debug.retrieved_count, 1);
        assert.equal(payload.debug.chunks[0].similarity, 0.81);

        const promptText = capturedGenerationBody?.contents?.[0]?.parts?.[0]?.text || "";
        const systemText = capturedGenerationBody?.systemInstruction?.parts?.[0]?.text || "";
        assert.ok(systemText.includes("Answer ONLY from the retrieved evidence"));
        assert.ok(promptText.includes("Skill-gap scoring model"));
        assert.ok(promptText.includes("https://github.com/rafianoor213/ELEVORA-APP"));
        assert.ok(!promptText.includes("test-gemini-placeholder"));
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("ask handler returns clear GEMINI_MODEL message without secrets when Gemini returns 404", async () => {
  const originalFetch = globalThis.fetch;
  const vector768 = Array.from({ length: 768 }, () => 0.02);

  globalThis.fetch = async url => {
    const target = String(url);
    if (target.includes(":embedContent")) {
      return new Response(JSON.stringify({ embedding: { values: vector768 } }), { status: 200 });
    }
    if (target.includes("/rest/v1/rpc/match_elevora_knowledge")) {
      return new Response(
        JSON.stringify([
          {
            document_id: "career-skill-gap",
            title: "Skill-gap scoring model",
            source: "README.md",
            url: "https://github.com/rafianoor213/ELEVORA-APP",
            content: "Matched essential skills are weighted at 70 percent.",
            similarity: 0.81
          }
        ]),
        { status: 200 }
      );
    }
    if (target.includes(":generateContent")) {
      return new Response(JSON.stringify({ error: { message: "models/old-model not found" } }), { status: 404 });
    }
    throw new Error("Unexpected URL: " + target);
  };

  try {
    await withEnv(
      {
        GEMINI_API_KEY: "test-gemini-placeholder",
        GEMINI_MODEL: "old-model",
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
        ELEVORA_RAG_ADMIN_TOKEN: "test-admin-placeholder"
      },
      async () => {
        const response = await handler({
          httpMethod: "POST",
          body: JSON.stringify({ question: "How does ELEVORA score essential skills?" })
        });
        const payload = JSON.parse(response.body);
        assert.equal(response.statusCode, 502);
        assert.equal(payload.success, false);
        assert.ok(payload.error.includes("GEMINI_MODEL"));
        assert.ok(payload.error.includes("404"));
        assert.ok(!payload.error.includes("test-gemini-placeholder"));
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("ask handler abstains without calling Gemini when no sources are retrieved", async () => {
  const originalFetch = globalThis.fetch;
  const vector768 = Array.from({ length: 768 }, () => 0.02);
  let generateCalled = false;

  globalThis.fetch = async url => {
    const target = String(url);
    if (target.includes(":embedContent")) {
      return new Response(JSON.stringify({ embedding: { values: vector768 } }), { status: 200 });
    }
    if (target.includes("/rest/v1/rpc/match_elevora_knowledge")) {
      return new Response(JSON.stringify([]), { status: 200 });
    }
    if (target.includes(":generateContent")) {
      generateCalled = true;
      return new Response("{}", { status: 500 });
    }
    throw new Error("Unexpected URL: " + target);
  };

  try {
    await withEnv(
      {
        GEMINI_API_KEY: "test-gemini-placeholder",
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-placeholder",
        ELEVORA_RAG_ADMIN_TOKEN: "test-admin-placeholder"
      },
      async () => {
        const response = await handler({
          httpMethod: "POST",
          body: JSON.stringify({ question: "What is the weather on Mars?" })
        });
        const payload = JSON.parse(response.body);
        assert.equal(response.statusCode, 200);
        assert.equal(generateCalled, false);
        assert.equal(payload.grounded, false);
        assert.equal(payload.abstained, true);
        assert.deepEqual(payload.sources, []);
        assert.ok(payload.answer.toLowerCase().includes("enough verified elevora evidence"));
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
