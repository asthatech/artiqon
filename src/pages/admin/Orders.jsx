import { useEffect, useState } from "react";
import { applyOrderStock, applyVaultForOrder, subscribeOrders, updateOrder } from "../../lib/api";
import { ORDER_STATUSES } from "../../config";
import { fmtDate, inr } from "../../lib/format";
import { downloadCsv } from "./util";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => subscribeOrders((list, err) => { setOrders(list); setError(!!err); }), []);

  if (orders === null) return <p className="muted center">Loading orders…</p>;

  const shown = orders.filter((o) =>
    (filter === "all" || o.status === filter) &&
    (!q.trim() || (o.orderNo + o.customer.name + o.customer.phone).toLowerCase().includes(q.toLowerCase()))
  );

  const exportCsv = () =>
    downloadCsv("artiqon-orders.csv", [
      ["Order", "Date", "Status", "Name", "Phone", "City", "Items", "Subtotal", "Discount", "Shipping", "Total", "Payment"],
      ...orders.map((o) => [o.orderNo, new Date(o.createdAt).toLocaleString("en-IN"), o.status, o.customer.name, o.customer.phone, o.customer.city,
        o.items.map((i) => `${i.name}${i.variant ? " (" + i.variant + ")" : ""} x${i.qty}`).join("; "), o.subtotal, o.discount || 0, o.shipping, o.total, o.paymentMethod]),
    ]);

  return (
    <>
      {error && <p className="error-box">Couldn't load orders. Check you're logged in with an admin email and your Firestore rules are published.</p>}
      <div className="toolbar" style={{ justifyContent: "space-between" }}>
        <input placeholder="Search order no., name or phone…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
        <button className="btn small ghost" onClick={exportCsv}>⬇ Export CSV</button>
      </div>
      <div className="chips">
        <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>All</button>
        {ORDER_STATUSES.map((s) => (
          <button key={s.id} className={filter === s.id ? "on" : ""} onClick={() => setFilter(s.id)}>{s.label}</button>
        ))}
      </div>

      {shown.length === 0 ? <p className="muted center">No orders here yet.</p> : (
        <div className="orders">
          {shown.map((o) => {
            const st = ORDER_STATUSES.find((s) => s.id === o.status);
            return (
              <div className="order" key={o.id}>
                <div className="order-row" onClick={() => setOpenId(openId === o.id ? null : o.id)}>
                  <b>{o.orderNo}</b><span>{o.customer.name}</span><span className="muted">{fmtDate(o.createdAt)}</span>
                  <b>{inr(o.total)}</b><span className={"pill " + st?.tone}>{st?.label}</span>
                </div>
                {openId === o.id && (
                  <div className="order-detail">
                    <div>
                      <h4>Items</h4>
                      {o.items.map((i, n) => (
                        <div key={n} className="oi">
                          <b>{i.name}{i.variant ? ` (${i.variant})` : ""} × {i.qty}</b> · {inr(i.price * i.qty)}
                          {i.custom && <ul>{Object.entries(i.custom).filter(([, v]) => v).map(([k, v]) => <li key={k}><em>{k}:</em> {v}</li>)}</ul>}
                        </div>
                      ))}
                      {o.note && <p><em>Note:</em> {o.note}</p>}
                      <p className="muted small">Subtotal {inr(o.subtotal)}{o.discount ? ` · Discount −${inr(o.discount)} (${o.coupon})` : ""} · Shipping {o.shipping ? inr(o.shipping) : "free"}</p>
                    </div>
                    <div>
                      <h4>Customer</h4>
                      <p>{o.customer.name}<br />{o.customer.phone}{o.customer.email && <><br />{o.customer.email}</>}</p>
                      <p>{o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pincode}</p>
                      <p><em>Payment:</em> {o.payment?.verified ? <>Paid online · <a href={`https://dashboard.razorpay.com/app/payments/${o.payment.paymentId}`} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>{o.payment.paymentId}</a> (check in Razorpay)</> : o.paymentMethod === "upi" ? "UPI (verify screenshot)" : "Confirm on WhatsApp"}</p>
                      <div className="oa">
                        <select value={o.status} onChange={async (e) => { const st = e.target.value; await updateOrder(o.id, { status: st }, o.orderNo); if (["confirmed", "paid", "making", "shipped", "delivered"].includes(st)) { await applyOrderStock({ ...o, status: st }); const v = await applyVaultForOrder({ ...o, status: st }); if (v.conflicts.length) window.alert("Heads up: " + v.conflicts.join(", ") + " was already sold to another order. Contact this customer on WhatsApp."); } }} aria-label="Order status">
                          {ORDER_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                        <a className="btn small" target="_blank" rel="noreferrer"
                          href={`https://wa.me/91${o.customer.phone}?text=${encodeURIComponent(`Hi ${o.customer.name.split(" ")[0]}! This is Astha from Artiqon about your order ${o.orderNo}`)}`}>
                          WhatsApp customer
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
