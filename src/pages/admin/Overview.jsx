import { useEffect, useMemo, useState } from "react";
import { getProducts, subscribeOrders } from "../../lib/api";
import { ORDER_STATUSES } from "../../config";
import { inr } from "../../lib/format";
import { dayKey, EARNED } from "./util";

export default function Overview() {
  const [orders, setOrders] = useState(null);
  const [products, setProducts] = useState([]);
  const [now] = useState(() => Date.now());

  useEffect(() => subscribeOrders(setOrders), []);
  useEffect(() => {
    let alive = true;
    getProducts().then((p) => alive && setProducts(p)).catch(() => {});
    return () => { alive = false; };
  }, []);

  const d = useMemo(() => {
    const list = orders || [];
    const earned = list.filter((o) => EARNED.includes(o.status));
    const revenue = earned.reduce((s, o) => s + o.total, 0);
    const today = dayKey(now);

    const days = Array.from({ length: 14 }, (_, i) => dayKey(now - (13 - i) * 86400000));
    const byDay = Object.fromEntries(days.map((k) => [k, 0]));
    earned.forEach((o) => { const k = dayKey(o.createdAt); if (k in byDay) byDay[k] += o.total; });
    const max = Math.max(1, ...Object.values(byDay));

    const sold = {};
    earned.forEach((o) => o.items.forEach((i) => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const status = Object.fromEntries(ORDER_STATUSES.map((s) => [s.id, list.filter((o) => o.status === s.id).length]));
    return {
      total: list.length, revenue, aov: earned.length ? Math.round(revenue / earned.length) : 0,
      todayCount: list.filter((o) => dayKey(o.createdAt) === today).length,
      week: days.slice(-7).reduce((s, k) => s + byDay[k], 0),
      days, byDay, max, top, status,
    };
  }, [orders, now]);

  if (orders === null) return <p className="muted center">Loading…</p>;
  const low = products.filter((p) => typeof p.stock === "number" && p.stock <= 3);
  const drafts = products.filter((p) => p.published === false || !(Number(p.price) > 0 || p.variants?.length)).length;
  const stockPics = products.filter((p) => p.stockPhoto).length;

  return (
    <>
      <div className="stats">
        <div><small>Orders today</small><b>{d.todayCount}</b></div>
        <div><small>Revenue, last 7 days</small><b>{inr(d.week)}</b></div>
        <div><small>Total paid revenue</small><b>{inr(d.revenue)}</b></div>
        <div><small>Average order</small><b>{inr(d.aov)}</b></div>
        <div><small>All orders</small><b>{d.total}</b></div>
      </div>

      {(drafts > 0 || stockPics > 0) && (
        <div className="demo-banner" style={{ marginBottom: 16 }}>
          To do before launch: <b>{drafts}</b> products are drafts (no price or not live) and <b>{stockPics}</b> still use stock photos. Go to Products to set prices, publish and add your photos.
        </div>
      )}

      <div className="two-col">
        <div className="card-box">
          <h3>Revenue, last 14 days</h3>
          <div className="bars" role="img" aria-label="Revenue per day for the last 14 days">
            {d.days.map((k) => (
              <div key={k} title={`${k}: ${inr(d.byDay[k])}`}>
                <span style={{ height: `${(d.byDay[k] / d.max) * 100}%` }} />
                <small>{k.slice(8)}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="card-box">
          <h3>Orders by status</h3>
          {ORDER_STATUSES.map((s) => (
            <div className="sum" key={s.id}><span className={"pill " + s.tone}>{s.label}</span><b>{d.status[s.id]}</b></div>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="card-box">
          <h3>Best sellers</h3>
          {d.top.length === 0 ? <p className="muted">Sales will show up here once orders are paid.</p> :
            d.top.map(([name, qty]) => <div className="sum" key={name}><span>{name}</span><b>{qty} sold</b></div>)}
        </div>
        <div className="card-box">
          <h3>Low stock</h3>
          {low.length === 0 ? <p className="muted">Nothing running low. Set a stock count on a product to track it.</p> :
            low.map((p) => <div className="sum" key={p.id}><span>{p.name}</span><b>{p.stock} left</b></div>)}
        </div>
      </div>
    </>
  );
}
