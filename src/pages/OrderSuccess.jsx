import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BRAND } from "../config";
import { inr } from "../lib/format";
import { usePageMeta } from "../lib/seo";

export default function OrderSuccess() {
  usePageMeta("Order confirmed");
  const { state } = useLocation();
  const [copied, setCopied] = useState(false);

  let order = state?.order;
  if (!order) {
    try { order = JSON.parse(sessionStorage.getItem("aq_last_order")); } catch { order = null; }
  }

  if (!order)
    return (
      <section className="section center">
        <h2>No recent order found</h2>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </section>
    );

  const upi = `upi://pay?pa=${encodeURIComponent(BRAND.upiId)}&pn=Artiqon&am=${order.total}&cu=INR&tn=${encodeURIComponent(order.orderNo)}`;

  const lines = order.items.map((i) => {
    const extra = i.custom ? "\n   " + Object.entries(i.custom).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n   ") : "";
    return `• ${i.name}${i.variant ? " (" + i.variant + ")" : ""} x${i.qty} (${inr(i.price * i.qty)})${extra}`;
  }).join("\n");

  const wa = encodeURIComponent(
    `Hi Artiqon! I just placed order ${order.orderNo}.\n\n${lines}\n\nTotal: ${inr(order.total)}\nName: ${order.customer.name}\n` +
      (order.payment?.verified ? "I've paid online. Looking forward to it!" : order.paymentMethod === "upi" ? "I'll share my UPI payment screenshot here." : "Please confirm my order and share payment details.")
  );

  const copy = async () => {
    try { await navigator.clipboard.writeText(BRAND.upiId); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  return (
    <section className="section narrow center success">
      <div className="tick">✓</div>
      <span className="eyebrow">Thank you, {order.customer.name.split(" ")[0]}!</span>
      <h2>Your order is placed</h2>
      <p className="muted">Order number <b>{order.orderNo}</b>. Astha will confirm it on WhatsApp shortly.</p>

      <div className="card-box">
        {order.payment?.verified ? (
          <>
            <h3>Payment received ✓</h3>
            <p className="muted">Thank you! Your payment of {inr(order.total)} is confirmed (ref {order.payment.paymentId}). Astha will start making your gift right away.</p>
          </>
        ) : order.paymentMethod === "upi" ? (
          <>
            <h3>Pay {inr(order.total)} by UPI</h3>
            <div className="upi-id">{BRAND.upiId}<button onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button></div>
            <a className="btn block" href={upi}>Open my UPI app</a>
            <p className="muted small">On a laptop? Copy the UPI ID and pay from your phone. Add <b>{order.orderNo}</b> in the remark.</p>
          </>
        ) : (
          <>
            <h3>Next step</h3>
            <p className="muted">Send us a quick message on WhatsApp and we'll confirm everything.</p>
          </>
        )}
        <a className="btn dark block" target="_blank" rel="noreferrer" href={`https://wa.me/${BRAND.whatsapp}?text=${wa}`}>
           {order.payment?.verified ? "Message Astha on WhatsApp" : order.paymentMethod === "upi" ? "Send payment screenshot on WhatsApp" : "Confirm on WhatsApp"}
        </a>
      </div>

      <p className="muted small">Save your order number to <Link to="/track" style={{ textDecoration: "underline" }}>track your order</Link> any time.</p>
      <Link to="/shop" className="btn ghost">Keep shopping</Link>
    </section>
  );
}
