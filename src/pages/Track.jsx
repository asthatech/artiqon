import { useState } from "react";
import { Link } from "react-router-dom";
import { getTracking } from "../lib/api";
import { ORDER_STATUSES } from "../config";
import { usePageMeta } from "../lib/seo";

const FLOW = ["new", "confirmed", "paid", "making", "shipped", "delivered"];
const COPY = {
  new: "We've received your order and will confirm it on WhatsApp shortly.",
  confirmed: "Your order is confirmed. We'll share payment details if pending.",
  paid: "Payment received. Your piece will be started very soon.",
  making: "Astha is making your gift by hand right now",
  shipped: "On its way to you! Keep an eye on WhatsApp for courier details.",
  delivered: "Delivered. We hope it made someone smile!",
  cancelled: "This order was cancelled. Message us if this is a surprise.",
};

export default function Track() {
  usePageMeta("Track your order", "Check the status of your Artiqon order.");
  const [no, setNo] = useState("");
  const [res, setRes] = useState(undefined);
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault();
    if (!no.trim()) return;
    setBusy(true);
    try { setRes(await getTracking(no)); } catch { setRes(null); }
    setBusy(false);
  };

  const idx = res ? FLOW.indexOf(res.status) : -1;

  return (
    <section className="section narrow center">
      <div className="head"><span className="eyebrow">Where's my gift?</span><h2>Track your order</h2></div>
      <form className="track-form" onSubmit={go}>
        <input placeholder="Order number, e.g. AQ-1A2B3C" value={no} onChange={(e) => setNo(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? "…" : "Track"}</button>
      </form>

      {res === null && <p className="error-box" style={{ marginTop: 24 }}>We couldn't find that order number. Check it and try again, or <Link to="/contact">contact us</Link>.</p>}

      {res && (
        <div className="card-box" style={{ marginTop: 28, textAlign: "left" }}>
          <h3>Hi {res.firstName || "there"}</h3>
          <p className="muted">Order <b>{res.orderNo}</b> · <b>{ORDER_STATUSES.find((s) => s.id === res.status)?.label}</b></p>
          {res.status !== "cancelled" && (
            <ol className="stepper">
              {FLOW.map((s, i) => (
                <li key={s} className={i <= idx ? "done" : ""}>{ORDER_STATUSES.find((x) => x.id === s)?.label}</li>
              ))}
            </ol>
          )}
          <p>{COPY[res.status]}</p>
        </div>
      )}
    </section>
  );
}
