import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { getStoreProducts } from "../lib/api";
import { buildFacts, faqAnswer } from "../lib/faqBot";
import { BRAND } from "../config";

const CHIPS = ["What is a time capsule letter?", "How long does delivery take?", "Do the flowers wilt?", "I need a custom gift"];

export default function ChatWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "bot", text: "Hi! I'm Artiqon's assistant. Ask me about time capsule letters, flowers, delivery or custom gifts." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const facts = useRef(null);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);

  if (pathname.startsWith("/admin")) return null;

  const ask = async (text) => {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...msgs, { role: "user", text: q }];
    setMsgs(history);
    setInput("");
    setBusy(true);
    let reply = null;
    try {
      if (!facts.current) facts.current = buildFacts(await getStoreProducts());
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      const res = await fetch("/.netlify/functions/chat", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ facts: facts.current, messages: history.slice(-8).map((m) => ({ role: m.role === "bot" ? "assistant" : "user", text: m.text })) }),
      });
      clearTimeout(timer);
      if (res.ok) { const d = await res.json(); if (d.reply) reply = { text: d.reply, handoff: !!d.handoff }; }
    } catch { /* fall back below */ }
    if (!reply) reply = faqAnswer(q);
    setMsgs((m) => [...m, { role: "bot", text: reply.text, handoff: reply.handoff, q }]);
    setBusy(false);
  };

  const wa = (q) => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(q ? `Hi Artiqon! I was chatting on your website. My question: ${q}` : "Hi Artiqon!")}`;

  return (
    <>
      {!open && <button className="chat-fab" onClick={() => setOpen(true)} aria-label="Open chat assistant">Ask us</button>}
      {open && (
        <section className="chat" role="dialog" aria-label="Chat assistant">
          <header><b>Ask Artiqon</b><button onClick={() => setOpen(false)} aria-label="Close chat">✕</button></header>
          <p className="chat-note">Please don't share phone numbers, addresses or payment details here. Replies may occasionally be wrong; Astha confirms orders and prices herself.</p>
          <div className="chat-log" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={"bubble " + m.role}>
                {m.text}
                {m.handoff && <a className="chat-wa" href={wa(m.q)} target="_blank" rel="noreferrer">Message Astha on WhatsApp</a>}
              </div>
            ))}
            {busy && <div className="bubble bot muted">Typing…</div>}
            <div ref={end} />
          </div>
          {msgs.length === 1 && <div className="chat-chips">{CHIPS.map((c) => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>}
          <form onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value.slice(0, 400))} placeholder="Type your question…" aria-label="Your message" />
            <button className="btn small" disabled={busy || !input.trim()}>Send</button>
          </form>
        </section>
      )}
    </>
  );
}
