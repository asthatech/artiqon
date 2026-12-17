import { useState } from "react";
import { BRAND } from "../config";
import { sendMessage } from "../lib/api";
import { usePageMeta } from "../lib/seo";

const TYPES = ["Custom letter", "Bouquet letter", "Satin bouquet", "Pop art portrait", "Pencil sketch", "Crochet piece", "Resin keepsake", "Gift hamper / bulk order", "Something else"];

export default function CustomOrder() {
  usePageMeta("Custom order request", "Request a personalised handmade gift from Artiqon: letters, portraits, hampers and more.");
  const [f, setF] = useState({ name: "", phone: "", type: TYPES[0], occasion: "", budget: "", deadline: "", details: "", website: "" });
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const summary = `Hi Artiqon! I'd like a custom order.\nType: ${f.type}\nOccasion: ${f.occasion || "-"}\nBudget: ${f.budget || "-"}\nNeeded by: ${f.deadline || "-"}\nDetails: ${f.details}\nName: ${f.name}`;

  const submit = async (e) => {
    e.preventDefault();
    if (f.website) return setState("done");
    if (f.name.trim().length < 2 || !/^[6-9]\d{9}$/.test(f.phone.trim()) || f.details.trim().length < 15)
      return setErr("Please add your name, a valid 10-digit mobile number and a few lines about what you'd like.");
    setErr("");
    setState("busy");
    try {
      await sendMessage({
        kind: "custom", name: f.name.trim(), contact: f.phone.trim(),
        message: `${f.type} | Occasion: ${f.occasion || "-"} | Budget: ${f.budget || "-"} | Needed by: ${f.deadline || "-"}\n\n${f.details.trim()}`,
      });
      setState("done");
    } catch {
      setState("idle");
      setErr("Couldn't send. Please use the WhatsApp button instead.");
    }
  };

  if (state === "done")
    return (
      <section className="section narrow center success">
        <div className="tick">✓</div><h2>Request received</h2>
        <p className="muted">Thank you, {f.name.split(" ")[0] || "lovely"}! I'll review your idea and message you on WhatsApp with a quote and timeline.</p>
        <a className="btn dark" target="_blank" rel="noreferrer" href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(summary)}`}> Send reference photos on WhatsApp</a>
      </section>
    );

  return (
    <section className="section narrow">
      <div className="head center"><span className="eyebrow">Your idea, made real</span><h2>Custom order <em>request</em></h2>
        <p className="muted">Can't find exactly what you're imagining? Tell me about it. I'll reply with a quote and timeline. No obligation.</p></div>
      <form className="card-box" onSubmit={submit} noValidate>
        <div className="two">
          <label><span>Your name *</span><input value={f.name} onChange={set("name")} autoComplete="name" /></label>
          <label><span>Mobile number *</span><input value={f.phone} onChange={set("phone")} inputMode="numeric" maxLength={10} autoComplete="tel" /></label>
        </div>
        <div className="two">
          <label><span>What would you like?</span><select value={f.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label><span>Occasion</span><input value={f.occasion} onChange={set("occasion")} placeholder="Birthday, wedding, anniversary…" /></label>
        </div>
        <div className="two">
          <label><span>Budget (optional)</span><input value={f.budget} onChange={set("budget")} placeholder="e.g. ₹1500–2000" /></label>
          <label><span>Needed by (optional)</span><input type="date" value={f.deadline} onChange={set("deadline")} /></label>
        </div>
        <label><span>Tell me everything *</span><textarea rows={6} value={f.details} onChange={set("details")} placeholder="Who is it for? What do they love? Colours, names, messages, quantity… the more detail, the better." /></label>
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
        {err && <p className="error-box">{err}</p>}
        <button className="btn block" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Send my request"}</button>
        <p className="muted small center">You can send reference photos on WhatsApp after submitting.</p>
      </form>
    </section>
  );
}
