import test from "node:test";
import assert from "node:assert/strict";
import { retrieveKnowledge } from "../netlify/functions/knowledge.mjs";

test("retrieval ranks the skill scoring source for skill weighting queries", () => {
  const results = retrieveKnowledge("How are essential skills weighted?");
  assert.ok(results.length > 0);
  assert.equal(results[0].id, "career-skill-gap");
  assert.ok(results[0].url.startsWith("https://"));
});

test("retrieval returns no evidence for unrelated questions", () => {
  assert.deepEqual(retrieveKnowledge("quantum submarine recipes"), []);
});

test("retrieval caps result count", () => {
  assert.ok(retrieveKnowledge("career skills projects learning events", 99).length <= 6);
});
