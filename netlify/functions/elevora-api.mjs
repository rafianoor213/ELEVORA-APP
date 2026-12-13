const json = (body, statusCode = 200) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  },
  body: JSON.stringify(body)
});

const eventDirectories = [
  { title: "GDG Events", description: "Developer meetups, workshops and community seminars.", url: "https://gdg.community.dev/" },
  { title: "Microsoft Reactor", description: "Live technical sessions, workshops and webinars.", url: "https://developer.microsoft.com/en-us/reactor/" },
  { title: "AWS Events", description: "Cloud, AI and developer events from AWS.", url: "https://aws.amazon.com/events/" },
  { title: "Google Developer Events", description: "Official Google developer events and learning sessions.", url: "https://developers.google.com/events" },
  { title: "Devpost Hackathons", description: "Hackathons and builder opportunities.", url: "https://devpost.com/hackathons" }
];

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" }, body: "" };
  if (event.httpMethod !== "GET") return json({ error: "Method not allowed. Use GET." }, 405);

  const requestPath = event.path || "";
  const marker = "/elevora-api";
  const markerAt = requestPath.indexOf(marker);
  const path = (markerAt >= 0
    ? requestPath.slice(markerAt + marker.length)
    : requestPath.replace(/^\/api\/v1\/?/, "")).replace(/^\/+|\/+$/g, "");
  const generatedAt = new Date().toISOString();

  if (path === "" || path === "index") {
    return json({
      name: "ELEVORA Developer API",
      version: "1.0.0",
      description: "Read-only public endpoints for free learning discovery, job listings and event directories.",
      generated_at: generatedAt,
      authentication: "No API key required for public read-only endpoints.",
      endpoints: [
        { method: "GET", path: "/api/v1/resources", description: "Free learning resources and recent developer articles." },
        { method: "GET", path: "/api/v1/jobs", description: "External job-board listings from Arbeitnow." },
        { method: "GET", path: "/api/v1/events", description: "Official seminar and event discovery directories." },
        { method: "GET", path: "/api/v1/knowledge?q=...", description: "Semantic retrieval of approved ELEVORA knowledge using Gemini embeddings and Supabase pgvector." }
      ],
      data_policy: "Public discovery data only. No private user profiles, CVs or application data are exposed."
    });
  }

  if (path === "events") {
    return json({ success: true, source: "official_event_directories", live_event_dates_included: false, generated_at: generatedAt, items: eventDirectories });
  }

  if (path === "resources") {
    const curated = [
      { title: "freeCodeCamp", description: "Free, project-based programming and web development curriculum.", url: "https://www.freecodecamp.org/learn/", source: "Curated free course" },
      { title: "The Odin Project", description: "Open-source full-stack web development path.", url: "https://www.theodinproject.com/paths", source: "Curated free course" },
      { title: "CS50 by Harvard", description: "Free introduction to computer science.", url: "https://cs50.harvard.edu/x/", source: "Curated free course" },
      { title: "Microsoft Learn", description: "Free technical learning paths and modules.", url: "https://learn.microsoft.com/training/", source: "Curated free course" },
      { title: "Google Skillshop", description: "Free training for Google tools and platforms.", url: "https://skillshop.withgoogle.com/", source: "Curated free course" },
      { title: "Khan Academy Computing", description: "Free computing and programming lessons.", url: "https://www.khanacademy.org/computing", source: "Curated free course" }
    ];
    try {
      const response = await fetch("https://dev.to/api/articles?tag=javascript&per_page=8", { headers: { "Accept": "application/json", "User-Agent": "ELEVORA-Career-Platform/1.0" } });
      if (!response.ok) throw new Error("Learning feed provider unavailable");
      const articles = await response.json();
      const fresh = articles.map(article => ({
        title: article.title,
        description: article.description || "Community developer learning article.",
        url: article.url,
        source: "DEV Community",
        published_at: article.published_at
      }));
      return json({ success: true, generated_at: generatedAt, feed_status: "live", items: [...curated, ...fresh] });
    } catch {
      return json({ success: true, generated_at: generatedAt, feed_status: "curated_fallback", items: curated });
    }
  }

  if (path === "jobs") {
    try {
      const response = await fetch("https://www.arbeitnow.com/api/job-board-api", { headers: { "Accept": "application/json", "User-Agent": "ELEVORA-Career-Platform/1.0" } });
      if (!response.ok) throw new Error("Job feed provider unavailable");
      const payload = await response.json();
      const items = (payload.data || []).slice(0, 20).map(job => ({
        title: job.title,
        company: job.company_name,
        location: job.location || (job.remote ? "Remote" : "Location not specified"),
        url: job.url,
        tags: job.tags || [],
        remote: Boolean(job.remote),
        source: "Arbeitnow"
      }));
      return json({ success: true, generated_at: generatedAt, source: "Arbeitnow", feed_status: "live", items });
    } catch {
      return json({ success: false, generated_at: generatedAt, feed_status: "unavailable", items: [], message: "The external job provider is temporarily unavailable. Please retry later." }, 503);
    }
  }

  return json({ error: "Endpoint not found", available: ["/api/v1", "/api/v1/resources", "/api/v1/jobs", "/api/v1/events", "/api/v1/knowledge"] }, 404);
};
