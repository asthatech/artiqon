import { useEffect, useState } from "react";
import {
  addReview, deleteCoupon, deleteReview, listCoupons, listSubscribers, saveCoupon, subscribeAllReviews, updateReview,
} from "../../lib/api";
import { fmtDate } from "../../lib/format";
import { downloadCsv } from "./util";

export default function Marketing() {
  return (
    <>
      <Coupons />
      <Reviews />
      <Subscribers />
    </>
  );
}

const blank = { code: "", type: "percent", value: "", minOrder: "", expires: "", active: true };

function Coupons() {
  const [list, setList] = useState(null);
  const [c, setC] = useState(blank);
  const [err, setErr] = useState("");
  const refresh = () => listCoupons().then(setList).catch(() => setList([]));
  useEffect(() => {
    let alive = true;
    listCoupons().then((l) => alive && setList(l)).catch(() => alive && setList([]));
    return () => { alive = false; };
  }, []);

  const save = async (e) => {
    e.preventDefault();
    if (!/^[A-Za-z0-9]{3,20}$/.test(c.code.trim())) return setErr("Code: 3–20 letters/numbers, no spaces.");
    if (!(Number(c.value) > 0) || (c.type === "percent" && Number(c.value) > 90)) return setErr("Enter a valid value (percent max 90).");
    setErr("");
    await saveCoupon(c);
    setC(blank);
    refresh();
  };

  return (
    <div className="card-box pform" style={{ marginBottom: 28 }}>
      <h3>Discount codes</h3>
      <form onSubmit={save} className="coupon-form">
        <input placeholder="CODE" value={c.code} onChange={(e) => setC({ ...c, code: e.target.value.toUpperCase() })} aria-label="Code" />
        <select value={c.type} onChange={(e) => setC({ ...c, type: e.target.value })} aria-label="Type"><option value="percent">% off</option><option value="flat">₹ off</option></select>
        <input type="number" placeholder="Value" value={c.value} onChange={(e) => setC({ ...c, value: e.target.value })} aria-label="Value" />
        <input type="number" placeholder="Min order ₹" value={c.minOrder} onChange={(e) => setC({ ...c, minOrder: e.target.value })} aria-label="Minimum order" />
        <input type="date" value={c.expires} onChange={(e) => setC({ ...c, expires: e.target.value })} aria-label="Expiry date" />
        <button className="btn small">Save code</button>
      </form>
      {err && <p className="error-box">{err}</p>}
      {list?.length ? list.map((x) => (
        <div className="sum" key={x.code}>
          <span><b>{x.code}</b> · {x.type === "percent" ? `${x.value}% off` : `₹${x.value} off`}{x.minOrder ? ` over ₹${x.minOrder}` : ""}{x.expires ? ` · until ${x.expires}` : ""}{!x.active ? " · paused" : ""}</span>
          <span>
            <button className="link" onClick={async () => { await saveCoupon({ ...x, active: !x.active }); refresh(); }}>{x.active ? "Pause" : "Resume"}</button>{" · "}
            <button className="link" onClick={async () => { await deleteCoupon(x.code); refresh(); }}>Delete</button>
          </span>
        </div>
      )) : <p className="muted small">No codes yet. Create one like WELCOME10 for 10% off.</p>}
    </div>
  );
}

function Reviews() {
  const [list, setList] = useState(null);
  const [n, setN] = useState({ name: "", text: "", product: "", rating: 5 });
  useEffect(() => subscribeAllReviews(setList), []);

  const addManual = async (e) => {
    e.preventDefault();
    if (!n.name.trim() || !n.text.trim()) return;
    await addReview({ ...n, rating: Number(n.rating) }, true);
    setN({ name: "", text: "", product: "", rating: 5 });
  };

  return (
    <div className="card-box pform" style={{ marginBottom: 28 }}>
      <h3>Reviews</h3>
      <p className="muted small">New customer reviews wait here until you approve them. You can also add reviews from Instagram DMs or WhatsApp (with the customer's permission).</p>
      <form onSubmit={addManual} className="coupon-form">
        <input placeholder="Customer name" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} />
        <input placeholder="Product (optional)" value={n.product} onChange={(e) => setN({ ...n, product: e.target.value })} />
        <select value={n.rating} onChange={(e) => setN({ ...n, rating: e.target.value })}>{[5, 4, 3].map((r) => <option key={r} value={r}>{"★".repeat(r)}</option>)}</select>
        <input style={{ flex: "2 1 240px" }} placeholder="Their words" value={n.text} onChange={(e) => setN({ ...n, text: e.target.value })} />
        <button className="btn small">Add & publish</button>
      </form>
      {list === null ? <p className="muted">Loading…</p> : list.length === 0 ? <p className="muted small">No reviews yet.</p> : list.map((r) => (
        <div className={"order msg" + (r.approved ? "" : " unread")} key={r.id} style={{ marginTop: 10 }}>
          <div className="order-detail" style={{ display: "block", border: 0, paddingTop: 14 }}>
            <b>{r.name}</b> <span className="stars">{"★".repeat(r.rating || 5)}</span> <span className="muted">{r.product} · {r.approved ? "published" : "awaiting approval"}</span>
            <p style={{ margin: "8px 0" }}>{r.text}</p>
            <div className="oa">
              <button className="btn small ghost" onClick={() => updateReview(r.id, { approved: !r.approved })}>{r.approved ? "Unpublish" : "Approve & publish"}</button>
              <button className="btn small danger" onClick={() => window.confirm("Delete review?") && deleteReview(r.id)}>Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Subscribers() {
  const [subs, setSubs] = useState(null);
  useEffect(() => {
    let alive = true;
    listSubscribers().then((s) => alive && setSubs(s)).catch(() => alive && setSubs([]));
    return () => { alive = false; };
  }, []);
  return (
    <div className="card-box pform">
      <h3>Newsletter subscribers {subs ? `(${subs.length})` : ""}</h3>
      {subs?.length ? (
        <>
          <div className="admin-actions">
            <button className="btn small ghost" onClick={() => downloadCsv("artiqon-subscribers.csv", [["Email", "Joined"], ...subs.map((s) => [s.email, new Date(s.createdAt).toLocaleDateString("en-IN")])])}>⬇ Export CSV</button>
          </div>
          {subs.slice(0, 20).map((s) => <div className="sum" key={s.email}><span>{s.email}</span><span className="muted small">{fmtDate(s.createdAt)}</span></div>)}
          {subs.length > 20 && <p className="muted small">…and {subs.length - 20} more. Export to see everyone.</p>}
        </>
      ) : <p className="muted small">No subscribers yet. The signup box is in your footer and on the homepage.</p>}
    </div>
  );
}
