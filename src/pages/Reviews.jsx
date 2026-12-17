import { useEffect, useState } from "react";
import { addReview, getReviews } from "../lib/api";
import { usePageMeta } from "../lib/seo";

export default function Reviews() {
  usePageMeta("Customer reviews", "Read what Artiqon customers say about their handmade gifts.");
  const [reviews, setReviews] = useState(null);
  const [f, setF] = useState({ name: "", rating: 5, product: "", text: "", website: "" });
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    let alive = true;
    getReviews().then((r) => alive && setReviews(r)).catch(() => alive && setReviews([]));
    return () => { alive = false; };
  }, []);

  const avg = reviews?.length ? (reviews.reduce((s, r) => s + (r.rating || 5), 0) / reviews.length).toFixed(1) : null;

  const submit = async (e) => {
    e.preventDefault();
    if (f.website) return setState("done");
    if (f.name.trim().length < 2 || f.text.trim().length < 10) return setErr("Please add your name and a few words about your experience.");
    setErr("");
    setState("busy");
    try {
      await addReview({ name: f.name.trim(), rating: Number(f.rating), product: f.product.trim(), text: f.text.trim() });
      setState("done");
    } catch {
      setState("idle");
      setErr("Couldn't submit right now. Please try again later.");
    }
  };

  return (
    <section className="section">
      <div className="head center">
        <span className="eyebrow">Kind words</span><h2>Customer reviews</h2>
        {avg && <p className="muted"><span className="stars">★</span> {avg} average from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>}
      </div>

      {reviews === null ? <p className="center muted">Loading…</p> : reviews.length === 0 ? (
        <p className="center muted">No reviews yet. Be the first</p>
      ) : (
        <div className="reviews">
          {reviews.map((r) => (
            <figure key={r.id} className="review">
              <span className="stars">{"★".repeat(r.rating || 5)}{"☆".repeat(5 - (r.rating || 5))}</span>
              <p className="script">“{r.text}”</p>
              <figcaption><b>{r.name}</b><span>{r.product}</span></figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="narrow" style={{ margin: "60px auto 0", maxWidth: 640 }}>
        {state === "done" ? (
          <div className="card-box center"><div className="tick">✓</div><h3>Thank you</h3><p className="muted">Your review will appear once Astha approves it.</p></div>
        ) : (
          <form className="card-box" onSubmit={submit} noValidate>
            <h3>Share your experience</h3>
            <div className="two">
              <label><span>Your name</span><input value={f.name} onChange={set("name")} /></label>
              <label><span>What did you order? (optional)</span><input value={f.product} onChange={set("product")} /></label>
            </div>
            <label><span>Rating</span>
              <select value={f.rating} onChange={set("rating")}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}</select>
            </label>
            <label><span>Your review</span><textarea rows={4} value={f.text} onChange={set("text")} /></label>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
            {err && <p className="error-box">{err}</p>}
            <button className="btn block" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Submit review"}</button>
          </form>
        )}
      </div>
    </section>
  );
}
