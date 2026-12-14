import { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, Sparkles, ExternalLink, Minimize2 } from 'lucide-react';
import './FloatingCareerChat.css';

type ChatMessage = { role: 'user' | 'assistant'; content: string; sources?: Array<{ title?: string; url?: string; origin?: string }> };
type Props = { profile: { name: string; targetRole: string; skills: string[]; education: string } };

export default function FloatingCareerChat({ profile }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: `Hi ${profile.name || 'there'}! I'm ELEVORA's career assistant. Ask me about your ${profile.targetRole || 'career'} path, skills, projects, CV, interviews or learning resources.` }
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy, open]);

  useEffect(() => {
    document.body.classList.toggle('elevora-chat-open', open);
    return () => document.body.classList.remove('elevora-chat-open');
  }, [open]);

  const send = async () => {
    const question = draft.trim();
    if (!question || busy) return;
    setDraft('');
    setMessages(current => [...current, { role: 'user', content: question }]);
    setBusy(true);
    try {
      const response = await fetch('/api/v1/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, profile: { name: profile.name, targetRole: profile.targetRole, skills: profile.skills, education: profile.education } })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'I could not answer just now. Please try again.');
      const answer = data.answer || data.response || data.message || data.result || 'I could not find a useful answer. Try rephrasing your question.';
      setMessages(current => [...current, { role: 'assistant', content: typeof answer === 'string' ? answer : JSON.stringify(answer), sources: Array.isArray(data.sources) ? data.sources : [] }]);
    } catch (error) {
      setMessages(current => [...current, { role: 'assistant', content: error instanceof Error ? error.message : 'The career assistant is temporarily unavailable.' }]);
    } finally { setBusy(false); }
  };

  return (
    <div className="elevora-float-chat">
      {open && <section className="elevora-chat-panel" role="dialog" aria-label="ELEVORA career assistant">
        <header className="elevora-chat-head">
          <span className="elevora-chat-avatar"><Sparkles size={17}/></span>
          <div><strong>ELEVORA AI</strong><small>Career assistant · Here to help</small></div>
          <button type="button" aria-label="Minimize chat" onClick={() => setOpen(false)}><Minimize2 size={17}/></button>
          <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}><X size={18}/></button>
        </header>
        <div className="elevora-chat-messages" aria-live="polite">
          {messages.map((message, index) => <article className={`elevora-chat-message ${message.role}`} key={index}>
            <p>{message.content}</p>
            {!!message.sources?.length && <div className="elevora-chat-sources">{message.sources.map((source, i) => source.url ? <a key={i} href={source.url} target="_blank" rel="noreferrer">{source.title || 'Source'} <ExternalLink size={11}/></a> : null)}</div>}
          </article>)}
          {busy && <div className="elevora-chat-typing"><span/><span/><span/> ELEVORA is thinking…</div>}
          <div ref={endRef}/>
        </div>
        <form className="elevora-chat-compose" onSubmit={event => { event.preventDefault(); void send(); }}>
          <textarea value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); } }} rows={2} maxLength={1200} placeholder="Ask anything about your career…" aria-label="Message ELEVORA"/>
          <button type="submit" disabled={!draft.trim() || busy} aria-label="Send message"><Send size={17}/></button>
        </form>
        <footer className="elevora-chat-foot">AI guidance can be imperfect. Verify important career and course details.</footer>
      </section>}
      <button className={open ? "elevora-chat-launcher is-open" : "elevora-chat-launcher"} type="button" onClick={() => setOpen(value => !value)} aria-label={open ? "Close ELEVORA chat" : "Chat with ELEVORA"} aria-expanded={open}>
        {open ? <X size={23}/> : <><Bot size={22} aria-hidden="true"/><span>Ask ELEVORA</span><i aria-hidden="true"/></>}
      </button>
    </div>
  );
}
