# ELEVORA retrieval-augmented guidance

## Implemented baseline

Endpoint: `GET /api/v1/knowledge?q=...`

1. **Source corpus:** approved, version-controlled ELEVORA product and architecture facts.
2. **Chunking:** each source record is a short topical passage with a stable ID, title, source label, and URL.
3. **Normalization:** lowercase tokenization with punctuation removal.
4. **Retrieval:** title token matches receive a higher score than body matches; results are ranked and capped.
5. **Evidence response:** the API returns excerpts, source labels, source URLs, and a `grounded` flag.
6. **Answer policy:** if no source matches, the consumer is instructed to say the corpus does not support an answer.

This is a transparent lexical retrieval baseline. It is useful for testing provenance and grounded response behavior, but it is not semantic vector search and it does not itself call an LLM.

## Example

```http
GET /api/v1/knowledge?q=How%20does%20skill%20readiness%20work
```

The response includes ranked passages from the skill-gap scoring source. A downstream model may synthesize a response only from the returned passages and should cite their source labels.

## Evaluation plan

Maintain a small golden set of questions with expected source IDs. Track:
- Recall@3: whether an expected source appears in the first three results.
- Unsupported-answer rate: answers containing claims absent from retrieved evidence.
- No-result correctness: whether the assistant abstains when no source is relevant.
- Latency and provider error rate.

## Not implemented / not claimed

- No vector database or embedding index.
- No semantic or variable-sized chunking.
- No reranker.
- No query rewriting or contextual compression.
- No production-grade user-specific retrieval or document-level authorization.

These require a deliberate infrastructure decision and additional deployment configuration.
