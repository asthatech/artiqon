import { useEffect, useState } from "react";
import { getSettings, saveSettings } from "../../lib/api";
import { BRAND } from "../../config";

export default function Settings() {
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    getSettings().then((x) => alive && setS(x));
    return () => { alive = false; };
  }, []);

  if (!s) return <p className="muted center">Loading…</p>;
  const set = (k, v) => { setSaved(false); setS((p) => ({ ...p, [k]: v })); };
  const val = (k) => s[k] || BRAND[k] || "";

  const save = async (e) => {
    e.preventDefault();
    const wa = String(val("whatsapp")).replace(/\D/g, "");
    if (wa && wa.length < 11) return setErr("WhatsApp number needs the country code, e.g. 917725968877.");
    setErr("");
    await saveSettings({
      whatsapp: wa, email: String(val("email")).trim(), instagram: String(val("instagram")).replace(/^@/, "").trim(),
      upiId: String(val("upiId")).trim(), orderWebhook: String(val("orderWebhook")).trim(), freeShippingAbove: s.freeShippingAbove, shippingFlat: s.shippingFlat,
    });
    setSaved(true);
  };

  return (
    <form className="card-box pform" onSubmit={save}>
      <h3>Store settings</h3>
      <p className="muted small">These control your contact details and shipping across the whole site. No code needed. Changes show after a refresh.</p>
      <div className="two">
        <label><span>WhatsApp number (with country code)</span><input value={val("whatsapp")} onChange={(e) => set("whatsapp", e.target.value)} inputMode="numeric" /></label>
        <label><span>Contact email</span><input type="email" value={val("email")} onChange={(e) => set("email", e.target.value)} /></label>
      </div>
      <div className="two">
        <label><span>Instagram handle</span><input value={val("instagram")} onChange={(e) => set("instagram", e.target.value)} /></label>
        <label><span>UPI ID (customers pay to this)</span><input value={val("upiId")} onChange={(e) => set("upiId", e.target.value)} placeholder="e.g. name@okhdfcbank" /></label>
      </div>
      {!String(val("upiId")).trim() && <p className="demo-banner">No UPI ID yet, so checkout will offer “Confirm on WhatsApp” only. Add your UPI ID to enable UPI payments.</p>}
      <div className="two">
        <label><span>Free shipping above (₹)</span><input type="number" min="0" value={s.freeShippingAbove === "" ? BRAND.freeShippingAbove : s.freeShippingAbove} onChange={(e) => set("freeShippingAbove", e.target.value)} /></label>
        <label><span>Flat shipping fee (₹)</span><input type="number" min="0" value={s.shippingFlat === "" ? BRAND.shippingFlat : s.shippingFlat} onChange={(e) => set("shippingFlat", e.target.value)} /></label>
      </div>
      <label><span>Google Sheet link (optional): copies every new order into a Google Sheet and emails you</span>
        <input value={val("orderWebhook")} onChange={(e) => set("orderWebhook", e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" /></label>
      {err && <p className="error-box">{err}</p>}
      <div className="admin-actions">
        <button className="btn">Save settings</button>
        {saved && <span className="muted" style={{ alignSelf: "center" }}>Saved ✓</span>}
      </div>
    </form>
  );
}
