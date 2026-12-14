import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import { getCareerPathway } from './careerPathways';
import CareerPathwayHub from './CareerPathwayHub';
import {
  Activity, Bell, BookOpen, BriefcaseBusiness, CheckCircle2, Code2,
  Copy, ExternalLink, FileText, GraduationCap, MessageCircle, Send,
  Sparkles, Users, Zap
} from 'lucide-react';

type ToolkitProps = {
  profile: { name: string; targetRole: string; skills: string[]; education: string };
};

type FeedItem = {
  title: string;
  description?: string;
  url: string;
  source?: string;
  published_at?: string;
  company?: string;
  location?: string;
  tags?: string[];
};

type SourceCitation = {
  id: string;
  title: string;
  source?: string;
  url: string;
  excerpt?: string;
  similarity?: number;
  origin?: 'knowledge_base' | 'web' | string;
};

const safeExternalUrl = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '#';
  } catch {
    return '#';
  }
};

type DebugRetrieval = {
  query?: string;
  retrieved_count?: number;
  chunks?: SourceCitation[];
};

const tabs = [
  { id: 'pathway', label: 'Career Pathway', icon: BriefcaseBusiness },
  { id: 'chat', label: 'AI Coach', icon: MessageCircle },
  { id: 'cv', label: 'CV Match', icon: FileText },
  { id: 'courses', label: 'Free Courses', icon: GraduationCap },
  { id: 'events', label: 'Seminars & Jobs', icon: Bell },
  { id: 'mentor', label: 'Mentor Prep', icon: Users },
  { id: 'api', label: 'Developer API', icon: Code2 },
];

const courseLinks = [
  { title: 'freeCodeCamp', detail: 'Free, project-based web development curriculum.', url: 'https://www.freecodecamp.org/learn/' },
  { title: 'The Odin Project', detail: 'Open-source full-stack web development path.', url: 'https://www.theodinproject.com/paths' },
  { title: 'CS50 by Harvard', detail: 'Free introduction to computer science.', url: 'https://cs50.harvard.edu/x/' },
  { title: 'Microsoft Learn', detail: 'Free technical learning paths and modules.', url: 'https://learn.microsoft.com/training/' },
  { title: 'Google Skillshop', detail: 'Free training for Google tools and platforms.', url: 'https://skillshop.withgoogle.com/' },
  { title: 'Khan Academy Computing', detail: 'Free computing and programming lessons.', url: 'https://www.khanacademy.org/computing' },
];

const eventSources = [
  { title: 'GDG Events', description: 'Developer meetups, workshops and community seminars.', url: 'https://gdg.community.dev/' },
  { title: 'Microsoft Reactor', description: 'Live technical sessions, workshops and webinars.', url: 'https://developer.microsoft.com/en-us/reactor/' },
  { title: 'AWS Events', description: 'Cloud, AI and developer events from AWS.', url: 'https://aws.amazon.com/events/' },
  { title: 'Google Developer Events', description: 'Official Google developer events and learning sessions.', url: 'https://developers.google.com/events' },
  { title: 'Devpost', description: 'Hackathons and builder opportunities.', url: 'https://devpost.com/hackathons' },
];

export default function CareerToolkit({ profile }: ToolkitProps) {
  const careerPathway = getCareerPathway(profile.targetRole);
  const [tab, setTab] = useState('chat');
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatAnswer, setChatAnswer] = useState('');
  const [chatSources, setChatSources] = useState<SourceCitation[]>([]);
  const [chatOrigin, setChatOrigin] = useState<'knowledge_base' | 'web' | 'none' | ''>('');
  const [chatAbstained, setChatAbstained] = useState(false);
  const [chatDebug, setChatDebug] = useState<DebugRetrieval | null>(null);
  const [cvText, setCvText] = useState('');
  const [jobText, setJobText] = useState('');
  const [cvAnswer, setCvAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [resources, setResources] = useState<FeedItem[]>([]);
  const [jobs, setJobs] = useState<FeedItem[]>([]);
  const [eventLinks, setEventLinks] = useState<FeedItem[]>([]);
  const [feedBusy, setFeedBusy] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [notice, setNotice] = useState('');
  const [notifications, setNotifications] = useState(() => localStorage.getItem('elevora-notifications') === 'enabled');
  const [copied, setCopied] = useState('');
  const debugMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('debug') === '1';

  useEffect(() => {
    if (tab !== 'courses' && tab !== 'events') return;
    let active = true;
    setFeedBusy(true);
    setFeedError('');
    const endpoint = tab === 'courses' ? '/api/v1/resources' : '/api/v1/jobs';
    fetch(endpoint)
      .then(async response => {
        if (!response.ok) throw new Error('Feed is temporarily unavailable.');
        return response.json();
      })
      .then(data => {
        if (!active) return;
        if (tab === 'courses') {
          const items = Array.isArray(data.items) ? data.items : [];
          setResources(items);
          if (localStorage.getItem('elevora-notifications') === 'enabled' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('ELEVORA learning update', { body: items[0]?.title || 'Your learning feed has refreshed.' });
          }
        } else {
          const items = Array.isArray(data.items) ? data.items : [];
          setJobs(items);
          if (localStorage.getItem('elevora-notifications') === 'enabled' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('ELEVORA opportunity update', { body: items[0]?.title || 'Your job feed has refreshed.' });
          }
        }
      })
      .catch(() => {
        if (active) setFeedError('Live discovery is temporarily unavailable. You can still use the verified free-learning and event directories below.');
      })
      .finally(() => { if (active) setFeedBusy(false); });
    return () => { active = false; };
  }, [tab]);

  useEffect(() => {
    if (tab !== 'events') return;
    let active = true;
    fetch('/api/v1/events')
      .then(async response => {
        if (!response.ok) throw new Error('Event directory unavailable');
        return response.json();
      })
      .then(data => { if (active) setEventLinks(Array.isArray(data.items) ? data.items : []); })
      .catch(() => { if (active) setEventLinks([]); });
    return () => { active = false; };
  }, [tab]);

  const askCoach = async (kind: 'chat' | 'cv') => {
    const prompt = kind === 'chat' ? chatPrompt.trim() : [
      'Act as a constructive career coach. Compare the candidate CV against the target role and job description.',
      'Return: overall match estimate with clear caveat (not an ATS guarantee), strengths, missing keywords/skills, experience gaps, specific bullet rewrites, formatting/readability issues, and a prioritized action plan.',
      'CAREER PATHWAY: ' + careerPathway.family + '\\nCORE SKILLS TO CHECK: ' + careerPathway.skills.join(', ') + '\\nLEARNING SEQUENCE: ' + careerPathway.lessons.map(item => item.skill).join(' → '),
      'Do not invent experience, qualifications, metrics, or achievements. Suggest placeholders where evidence is missing.',
      'TARGET ROLE: ' + profile.targetRole,
      'CANDIDATE CV:\n' + cvText,
      'JOB DESCRIPTION:\n' + jobText
    ].join('\n\n');
    if (!prompt || (kind === 'cv' && (!cvText.trim() || !jobText.trim()))) {
      setNotice(kind === 'cv' ? 'Paste both your CV and the target job description first.' : 'Write a question for your AI coach first.');
      return;
    }
    setBusy(true);
    if (kind === 'cv') {
      setCvAnswer('');
    } else {
      setChatAnswer('');
      setChatSources([]);
      setChatOrigin('');
      setChatAbstained(false);
      setChatDebug(null);
    }
    try {
      const endpoint = kind === 'chat' ? (debugMode ? '/api/v1/ask?debug=1' : '/api/v1/ask') : '/api/ai';
      const payload = kind === 'chat'
        ? {
            question: chatPrompt.trim(),
            profile: { name: profile.name, targetRole: profile.targetRole, skills: profile.skills, education: profile.education, pathway: { family: careerPathway.family, requiredSkills: careerPathway.skills, roadmap: careerPathway.lessons.map(item => ({ skill: item.skill, detail: item.detail })) } },
            debug: debugMode
          }
        : {
            mode: 'advisor',
            prompt,
            profile: { ...profile, name: profile.name, targetRole: profile.targetRole, pathway: { family: careerPathway.family, requiredSkills: careerPathway.skills, roadmap: careerPathway.lessons.map(item => ({ skill: item.skill, detail: item.detail })) } }
          };
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'The AI service could not complete this request.');
      const answer = data.answer || data.response || data.message || data.result;
      const result = typeof answer === 'string' ? answer : JSON.stringify(data, null, 2);
      if (kind === 'cv') {
        setCvAnswer(result);
      } else {
        setChatAnswer(result);
        setChatSources(Array.isArray(data.sources) ? data.sources : []);
        setChatOrigin(typeof data.origin === 'string' ? data.origin : '');
        setChatAbstained(Boolean(data.abstained));
        setChatDebug(data.debug && typeof data.debug === 'object' ? data.debug : null);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI service unavailable. Please try again.';
      if (kind === 'cv') setCvAnswer(message);
      else setChatAnswer(message);
    } finally {
      setBusy(false);
    }
  };

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      setNotice('This browser does not support web notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      localStorage.setItem('elevora-notifications', 'enabled');
      setNotifications(true);
      new Notification('ELEVORA updates enabled', { body: 'We can show course and opportunity alerts while ELEVORA is open.' });
      setNotice('Browser notifications enabled for this device.');
    } else {
      setNotifications(false);
      localStorage.removeItem('elevora-notifications');
      setNotice('Notification permission was not granted.');
    }
  };

  const copyText = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(''), 1600);
  };

  return (
    <div className="toolkit">
      <section className="toolkit-hero panel">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> ELEVORA CAREER INTELLIGENCE</div>
          <h2>One workspace. Your next opportunity.</h2>
          <p className="muted">Ask for guidance, strengthen your CV, discover free learning, and prepare for your next mentor conversation.</p>
        </div>
        <div className="toolkit-hero-mark"><Zap size={30} /></div>
      </section>

      <div className="toolkit-tabs" role="tablist" aria-label="Career toolkit">
        {tabs.map(item => (
          <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'toolkit-tab active' : 'toolkit-tab'} onClick={() => setTab(item.id)}>
            <item.icon size={16} /> {item.label}
          </button>
        ))}
      </div>

      {tab === 'pathway' && <CareerPathwayHub targetRole={profile.targetRole} skills={profile.skills} />}

      {tab === 'chat' && <section className="panel toolkit-panel">
        <div className="eyebrow">YOUR PERSONAL AI CAREER COACH</div>
        <h2>Ask ELEVORA anything about your career.</h2>
        <p className="muted">Get practical guidance based on your target role: {profile.targetRole}.</p>
        <div className="toolkit-prompts">
          {['What should I learn next to become job-ready?', 'Review my portfolio plan.', 'How can I prepare for a technical internship interview?'].map(q => <button key={q} className="suggestion-chip" onClick={() => setChatPrompt(q)}>{q}</button>)}
        </div>
        <textarea value={chatPrompt} onChange={e => setChatPrompt(e.target.value)} maxLength={500} rows={4} placeholder="Ask about skills, projects, interviews, career paths..." />
        <button className="btn btn-primary" disabled={busy} onClick={() => askCoach('chat')}>{busy ? 'Thinking…' : 'Ask ELEVORA'} <Send size={15} /></button>
        {chatAnswer && (
          <div className="toolkit-answer">
            <b><Sparkles size={15} /> ELEVORA RESPONSE</b>
            <div className="toolkit-markdown">
              <Markdown
                skipHtml
                components={{
                  a: ({ node: _node, children, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer">
                      {children}
                    </a>
                  ),
                }}
              >
                {chatAnswer}
              </Markdown>
            </div>
            {chatSources.length > 0 && (
              <div className="toolkit-citations">
                <div className="toolkit-citations-title">SOURCES CITED</div>
                {chatSources.map(item => {
                  const isWeb = item.origin === 'web' || (!item.origin && chatOrigin === 'web');
                  const originLabel = isWeb ? 'Web' : 'ELEVORA knowledge base';
                  return (
                    <a
                      className="toolkit-citation-row"
                      href={safeExternalUrl(item.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      key={item.id || item.url}
                    >
                      <div>
                        <div className="toolkit-citation-head">
                          <strong>{item.title}</strong>
                          <span className={isWeb ? 'toolkit-origin-badge web' : 'toolkit-origin-badge kb'}>
                            {originLabel}
                          </span>
                        </div>
                        <span className="toolkit-citation-url">{item.url}</span>
                      </div>
                      {typeof item.similarity === 'number' && (
                        <small>{(item.similarity * 100).toFixed(1)}% match</small>
                      )}
                    </a>
                  );
                })}
              </div>
            )}
            {chatAbstained && chatSources.length === 0 && (
              <p className="sample-note">No matching verified ELEVORA sources were retrieved for this question.</p>
            )}
            {debugMode && chatDebug && (
              <div className="toolkit-debug">
                <div className="toolkit-citations-title">DEBUG RETRIEVAL ({chatDebug.retrieved_count ?? 0} CHUNKS)</div>
                {(chatDebug.chunks || []).map(chunk => (
                  <div className="toolkit-debug-chunk" key={chunk.id}>
                    <div>
                      <code>{chunk.id}</code>
                      <span>{typeof chunk.similarity === 'number' ? chunk.similarity.toFixed(4) : 'n/a'}</span>
                    </div>
                    <p>{chunk.excerpt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>}

      {tab === 'cv' && <section className="panel toolkit-panel">
        <div className="eyebrow">AI CV ↔ JOB DESCRIPTION COMPARISON</div>
        <h2>Make your CV more relevant — without making things up.</h2>
        <p className="muted">Paste your CV and the job description. ELEVORA will identify evidence-backed strengths, gaps, keyword coverage and improvements.</p>
        <label className="toolkit-label">YOUR CV / RESUME</label>
        <textarea value={cvText} onChange={e => setCvText(e.target.value)} rows={8} placeholder="Paste your CV text here..." />
        <label className="toolkit-label">TARGET JOB DESCRIPTION</label>
        <textarea value={jobText} onChange={e => setJobText(e.target.value)} rows={7} placeholder="Paste the internship or job description here..." />
        <button className="btn btn-primary" disabled={busy} onClick={() => askCoach('cv')}>{busy ? 'Comparing…' : 'Compare my CV with AI'} <Activity size={15} /></button>
        {cvAnswer && <div className="toolkit-answer"><b><FileText size={15} /> CV COMPARISON REPORT</b><p>{cvAnswer}</p></div>}
        <p className="sample-note">AI feedback is advisory, not a guaranteed ATS score or hiring prediction. Review every suggestion before using it.</p>
      </section>}

      {tab === 'courses' && <section className="panel toolkit-panel">
        <div className="eyebrow">FREE LEARNING DISCOVERY</div>
        <h2>Learn without a paywall.</h2>
        <p className="muted">Explore free course libraries and a live feed of developer learning articles.</p>
        {feedBusy && <p className="muted">Loading learning feed…</p>}
        {feedError && <p className="sample-note">{feedError}</p>}
        <div className="toolkit-resource-grid">
          {courseLinks.map(item => <a className="toolkit-resource" href={item.url} target="_blank" rel="noreferrer" key={item.title}><BookOpen size={18} /><b>{item.title}</b><span>{item.detail}</span><small>Open free resource <ExternalLink size={12} /></small></a>)}
        </div>
        <h3 className="toolkit-subheading">Fresh learning articles</h3>
        {resources.length === 0 && <p className="muted">The live article feed appears here when the API is available.</p>}
        {resources.map((item, index) => <a className="toolkit-feed-row" href={item.url} target="_blank" rel="noreferrer" key={item.url || index}><div><b>{item.title}</b><span>{item.description || item.source || 'Developer learning article'}</span></div><ExternalLink size={15} /></a>)}
      </section>}

      {tab === 'events' && <section className="panel toolkit-panel">
        <div className="eyebrow">LEARNING & CAREER OPPORTUNITIES</div>
        <h2>Stay connected to the developer community.</h2>
        <p className="muted">Explore seminar calendars, webinars, hackathons and live entry-level job feeds.</p>
        <div className="toolkit-notify-row">
          <div><b>Browser alerts</b><span>Show alerts on this device while ELEVORA is open.</span></div>
          <button className={notifications ? 'btn btn-complete' : 'btn btn-outline'} onClick={enableNotifications}><Bell size={15} /> {notifications ? 'Enabled' : 'Enable alerts'}</button>
        </div>
        <p className="sample-note">Background push alerts while the app is closed require a push service, saved subscriptions and server-side scheduling. This version does not claim to provide those yet.</p>
        <h3 className="toolkit-subheading">Seminar & event calendars</h3>
        <div className="toolkit-resource-grid">
          {(eventLinks.length ? eventLinks : eventSources).map(item => <a className="toolkit-resource" href={item.url} target="_blank" rel="noreferrer" key={item.title}><Bell size={18} /><b>{item.title}</b><span>{item.description}</span><small>Browse events <ExternalLink size={12} /></small></a>)}
        </div>
        <h3 className="toolkit-subheading">Live entry-level job feed</h3>
        {feedBusy && <p className="muted">Loading current job listings…</p>}
        {feedError && <p className="sample-note">{feedError}</p>}
        {jobs.map((item, index) => <a className="toolkit-feed-row" href={item.url} target="_blank" rel="noreferrer" key={item.url || index}><div><b>{item.title}</b><span>{item.company || item.location || 'External listing'} · {item.location || 'See listing'}</span></div><ExternalLink size={15} /></a>)}
        {jobs.length === 0 && !feedBusy && <p className="muted">The live job feed appears here when the API is available.</p>}
      </section>}

      {tab === 'mentor' && <section className="panel toolkit-panel">
        <div className="eyebrow">MENTOR MEETING PREPARATION</div>
        <h2>Walk into your next mentor session with a plan.</h2>
        <p className="muted">A focused question list based on your target role and current skills.</p>
        <div className="mentor-question-list">
          {[
            'Which 2–3 skills should I prioritize for ' + profile.targetRole + ' roles in the next 8 weeks?',
            'What is the biggest weakness you see in my current portfolio or project work?',
            'Can you recommend one realistic project that demonstrates job-ready ability?',
            'How should I explain my strongest project in a technical interview?',
            'What evidence should I add to my CV to make my skills credible?',
            'Which communities, seminars or open-source projects should I join?',
            'Could you review my learning plan and suggest what to remove or reorder?',
            'What would make you confident recommending me for an internship?',
          ].map((q, index) => <div className="mentor-question" key={q}><span>{String(index + 1).padStart(2, '0')}</span><p>{q}</p><button className="icon-btn" title="Copy question" onClick={() => copyText(q, String(index))}><Copy size={15} /></button></div>)}
        </div>
        {copied && <p className="sample-note">Question copied to clipboard.</p>}
      </section>}

      {tab === 'api' && <section className="panel toolkit-panel">
        <div className="eyebrow">INTEGRATION & DEVELOPER PLATFORM</div>
        <h2>Build with ELEVORA data.</h2>
        <p className="muted">The public read-only API provides curated learning resources and external job discovery results. No user profile or private CV data is exposed.</p>
        <div className="api-endpoint"><div><span>GET</span><b>/api/v1</b><small>API index and available routes</small></div><button className="icon-btn" onClick={() => copyText('/api/v1', 'root')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>GET</span><b>/api/v1/resources</b><small>Free learning resources and fresh developer articles</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/resources', 'resources')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>GET</span><b>/api/v1/jobs</b><small>External entry-level job listings</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/jobs', 'jobs')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>GET</span><b>/api/v1/events</b><small>Official seminar and event discovery directories</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/events', 'events')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>GET</span><b>/api/v1/knowledge?q=...</b><small>Gemini semantic search with Supabase pgvector; returns source excerpts and similarity</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/knowledge?q=skill%20readiness', 'knowledge')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>POST</span><b>/api/v1/ask</b><small>Grounded Q&amp;A: retrieves evidence from knowledge base, then generates cited answer</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/ask', 'ask')}><Copy size={15} /></button></div>
        <div className="api-endpoint"><div><span>POST</span><b>/api/v1/knowledge</b><small>Admin-only corpus ingestion; requires Authorization: Bearer token</small></div><button className="icon-btn" onClick={() => copyText('/api/v1/knowledge', 'ingest')}><Copy size={15} /></button></div>
        <h3 className="toolkit-subheading">Example request</h3>
        <pre className="api-code">fetch('/api/v1/knowledge?q=skill%20readiness')\n  .then(response =&gt; response.json())\n  .then(data =&gt; console.log(data.sources));</pre>
        <p className="sample-note">Retrieval uses Gemini gemini-embedding-001 (768 dimensions) and Supabase pgvector cosine similarity. Admin-only corpus ingestion uses POST /api/v1/knowledge with action=ingest and a server-side token. MCP tools remain a separate local stdio server.</p>
        <button className="btn btn-outline" onClick={() => window.open('/api/v1', '_blank', 'noopener,noreferrer')}>Open API index <ExternalLink size={14} /></button>
        {copied && <p className="sample-note">Endpoint path copied.</p>}
      </section>}

      {notice && <p className="toolkit-notice"><CheckCircle2 size={15} /> {notice}</p>}
    </div>
  );
}
