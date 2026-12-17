import { useState } from "react";
import { BRAND } from "../config";
import { sendMessage } from "../lib/api";
import { usePageMeta } from "../lib/seo";

export default function Contact() {
  usePageMeta("Contact", "Get in touch with Artiqon for custom orders, questions or collaborations.");
  const [f, setF] = useState({ name: "", contact: "", message: "", website: "" });
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.website) return setState("done"); // honeypot: bots fill this hidden field
    if (f.name.trim().length < 2 || f.contact.trim().length < 5 || f.message.trim().length < 10)
      return setErr("Please fill in your name, a phone/email and a short message.");
    setErr("");
    setState("busy");
    try {
      await sendMessage({ name: f.name.trim(), contact: f.contact.trim(), message: f.message.trim() });
      setState("done");
    } catch {
      setState("idle");
      setErr("Couldn't send. Please message us on WhatsApp instead.");
    }
  };

  return (
    <section className="section">
      <div className="head center"><span className="eyebrow">Say hello</span><h2>Let's talk <em>gifts</em></h2>
        <p className="muted">Custom idea? Bulk or wedding order? Question about an order? We reply fast.</p></div>

      <div className="contact-grid">
        <div className="contact-cards">
          <a className="card-box" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer"><b>WhatsApp</b><small>Fastest way to reach us</small></a>
          <a className="card-box" href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer"><b>@{BRAND.instagram}</b><small>DM us on Instagram</small></a>
          <a className="card-box" href={`mailto:${BRAND.email}`}><b>{BRAND.email}</b><small>We reply within a day</small></a>
          <p className="muted small"> {BRAND.hours}</p>
        </div>

        {state === "done" ? (
          <div className="card-box center"><div className="tick">✓</div><h3>Message sent</h3><p className="muted">Thank you! We'll get back to you soon.</p></div>
        ) : (
          <form className="card-box" onSubmit={submit} noValidate>
            <label><span>Your name</span><input value={f.name} onChange={set("name")} /></label>
            <label><span>Phone or email</span><input value={f.contact} onChange={set("contact")} /></label>
            <label><span>Message</span><textarea rows={5} value={f.message} onChange={set("message")} /></label>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
            {err && <p className="error-box">{err}</p>}
            <button className="btn block" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send message"}</button>
          </form>
        )}
      </div>
    </section>
  );
}
