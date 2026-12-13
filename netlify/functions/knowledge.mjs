const knowledgeBase = [
  {
    id: "career-learn-prove-earn",
    title: "ELEVORA Learn-to-Prove-to-Earn model",
    source: "ELEVORA product documentation",
    url: "https://github.com/rafianoor213/ELEVORA-APP",
    content: "ELEVORA guides learners through target career selection, market skill analysis, skill-gap identification, a personalized learning roadmap, practical capstone work, rubric evaluation, demonstrated skill profiles, and opportunity matching. Skill readiness is based on transparent matching and evidence of completed projects."
  },
  {
    id: "career-skill-gap",
    title: "Skill-gap scoring model",
    source: "ai_service.py and README.md",
    url: "https://github.com/rafianoor213/ELEVORA-APP",
    content: "The documented skill match formula weights matched essential skills at 70 percent and matched preferred skills at 30 percent. Career readiness additionally considers demonstrated skills. A skill marked demonstrated or verified is stronger evidence than a skill merely marked in progress. The benchmark dataset is curated for educational analysis and must not be presented as a live labor-market census."
  },
  {
    id: "project-evaluation",
    title: "Project evaluation rubric",
    source: "ai_service.py",
    url: "https://github.com/rafianoor213/ELEVORA-APP",
    content: "ELEVORA project evaluation uses six criteria: HTML structure and semantic quality, CSS styling and responsiveness, JavaScript functionality and state, user interaction and UX polish, code organization and best practices, and overall completeness and deliverables. Each criterion is scored out of ten for a maximum of sixty. Automated feedback is advisory and submitted artifacts are not independently executed or security-audited by this rubric."
  },
  {
    id: "learning-resources",
    title: "Learning resource discovery",
    source: "CareerToolkit and /api/v1/resources",
    url: "https://elevoraapp.netlify.app/",
    content: "The Career Toolkit links to freeCodeCamp, The Odin Project, Harvard CS50, Microsoft Learn, Google Skillshop, and Khan Academy Computing. The resource API also requests recent JavaScript articles from DEV Community and falls back to the curated course list when that provider is unavailable."
  },
  {
    id: "opportunities-and-events",
    title: "Opportunity and event feeds",
    source: "CareerToolkit and /api/v1/jobs, /api/v1/events",
    url: "https://elevoraapp.netlify.app/",
    content: "The job endpoint retrieves public listings from Arbeitnow and reports provider availability. The event endpoint currently returns official discovery directories such as GDG Events, Microsoft Reactor, AWS Events, Google Developer Events, and Devpost. It does not currently verify individual seminar dates, registration availability, or event schedules."
  },
  {
    id: "privacy-and-ai",
    title: "AI and privacy boundaries",
    source: "ELEVORA API implementation",
    url: "https://github.com/rafianoor213/ELEVORA-APP",
    content: "The public developer API is read-only and must not expose private user profiles, CV text, passwords, or application records. CV comparison is advisory, not an ATS guarantee. AI responses should not invent qualifications, experience, metrics, or achievements. Secrets belong in server-side environment variables and must never be placed in frontend bundles."
  },
  {
    id: "deployment-architecture",
    title: "Deployment architecture",
    source: "netlify.toml and repository documentation",
    url: "https://github.com/rafianoor213/ELEVORA-APP",
    content: "The React and TypeScript frontend is built with Vite and published from dist on Netlify. Netlify Functions provide serverless public API routes. The Python standard-library HTTP server and SQLite database are a separate backend deployment path and are not automatically hosted by a static Netlify site. SQLite on ephemeral serverless storage is not a durable production database."
  }
];

const tokens = value => (value.toLowerCase().match(/[a-z0-9+#.-]{2,}/g) || []);
const json = (body, statusCode = 200) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  },
  body: JSON.stringify(body)
});

export const retrieveKnowledge = (query, limit = 4) => {
  const queryTerms = [...new Set(tokens(query))];
  if (!queryTerms.length) return [];
  return knowledgeBase.map(doc => {
    const titleTerms = tokens(doc.title);
    const bodyTerms = tokens(doc.content);
    const score = queryTerms.reduce((sum, term) => {
      const titleHits = titleTerms.filter(token => token === term).length;
      const bodyHits = bodyTerms.filter(token => token === term).length;
      return sum + (titleHits * 3) + bodyHits;
    }, 0);
    return { ...doc, score };
  }).filter(doc => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(6, Number(limit) || 4)))
    .map(({ id, title, source, url, content, score }) => ({
      id, title, source, url, excerpt: content, relevance_score: score
    }));
};

export const handler = async event => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }, body: "" };
  if (event.httpMethod !== "GET") return json({ error: "Method not allowed. Use GET." }, 405);
  const params = new URLSearchParams(event.rawQuery || "");
  const query = (params.get("q") || "").trim();
  if (query.length < 2 || query.length > 300) return json({ error: "Provide a query between 2 and 300 characters." }, 400);
  const sources = retrieveKnowledge(query, params.get("limit"));
  return json({
    success: true,
    retrieval: "keyword-ranked RAG baseline",
    generated_at: new Date().toISOString(),
    query,
    grounded: sources.length > 0,
    answer: sources.length
      ? "Use the retrieved evidence below to answer. If it does not support a claim, say the information is not available in ELEVORA's current knowledge base."
      : "No matching ELEVORA source was found. Do not invent an answer; add an approved source or try a more specific query.",
    sources
  });
};
