import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../lib/api";
import { inr, orderNumber } from "../lib/format";
import { usePageMeta } from "../lib/seo";
import { track } from "../lib/analytics";
import { RAZORPAY, BRAND } from "../config";
import Img from "../components/Img";

const blank = { name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", note: "", website: "" };

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () => reject(new Error("Could not load Razorpay"));
    document.body.appendChild(s);
  });
}

export default function Checkout() {
  usePageMeta("Checkout");
  const { items, subtotal, discount, shipping, total, coupon, redeem, removeCoupon, clear } = useCart();
  const online = !!RAZORPAY.keyId;
  const upiOk = !!BRAND.upiId && !BRAND.upiId.includes("yourname");
  const [form, setForm] = useState(blank);
  const [payment, setPayment] = useState(online ? "online" : upiOk ? "upi" : "cod");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState(null);
  const navigate = useNavigate();

  if (items.length === 0)
    return (
      <section className="section center">
        <h2>Your bag is empty</h2>
        <Link to="/shop" className="btn">Browse gifts</Link>
      </section>
    );

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = "Enter a valid 10-digit mobile number";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "That email looks off";
    if (form.address.trim().length < 8) e.address = "Please enter your full address";
    if (!form.city.trim()) e.city = "Required";
    if (!form.state.trim()) e.state = "Required";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const tryCode = async () => {
    try {
      const r = await redeem(code);
      setCodeMsg(r);
    } catch {
      setCodeMsg({ ok: false, message: "Couldn't check that code. Try again." });
    }
  };

  const payOnline = async (orderNo) => {
    await loadRazorpay();
    const res = await fetch("/.netlify/functions/razorpay-order", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: total * 100, receipt: orderNo }),
    });
    const rzOrder = await res.json();
    if (!res.ok) throw new Error(rzOrder.error || "Could not start payment");

    return new Promise((resolve, reject) => {
      const rz = new window.Razorpay({
        key: RAZORPAY.keyId, amount: rzOrder.amount, currency: "INR", name: BRAND.name,
        description: `Order ${orderNo}`, order_id: rzOrder.id,
        prefill: { name: form.name, contact: form.phone, email: form.email },
        theme: { color: "#b9806b" },
        handler: async (r) => {
          try {
            const v = await fetch("/.netlify/functions/razorpay-verify", {
              method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r),
            });
            const out = await v.json();
            if (!out.verified) throw new Error("Payment could not be verified");
            resolve({ method: "razorpay", orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, verified: true });
          } catch (err) {
            reject(err);
          }
        },
        modal: { ondismiss: () => reject(new Error("dismissed")) },
      });
      rz.open();
    });
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (form.website) return; // honeypot
    if (!validate()) return;
    setBusy(true);
    setFail("");
    const orderNo = orderNumber();
    track("begin_checkout", { currency: "INR", value: total });
    let paymentInfo = null;
    try {
      if (payment === "online") paymentInfo = await payOnline(orderNo);

      const order = {
        orderNo,
        customer: {
          name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(),
          address: form.address.trim(), city: form.city.trim(), state: form.state.trim(), pincode: form.pincode.trim(),
        },
        note: form.note.trim(),
        paymentMethod: payment,
        payment: paymentInfo,
        items: items.map((i) => ({
          productId: i.productId, name: i.name, variant: i.variant || null, price: i.price, qty: i.qty, custom: i.custom || null,
        })),
        subtotal, discount, coupon: coupon?.code || null, shipping, total,
      };
      const saved = await createOrder(order);
      track("purchase", { transaction_id: orderNo, currency: "INR", value: total });
      sessionStorage.setItem("aq_last_order", JSON.stringify(saved));
      clear();
      navigate("/order-success", { state: { order: saved } });
    } catch (err) {
      if (err.message === "dismissed") {
        setFail("Payment was cancelled. You haven't been charged. Try again when you're ready.");
      } else if (paymentInfo) {
        setFail(`Your payment went through (ref ${paymentInfo.paymentId}) but we couldn't save the order. Please WhatsApp us this reference and we'll sort it out right away.`);
      } else {
        console.error(err);
        setFail("We couldn't place your order. Please try again, or message us on WhatsApp.");
      }
      setBusy(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label className={errors[k] ? "err" : ""}>
      <span>{label}</span>
      <input value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <em>{errors[k]}</em>}
    </label>
  );

  return (
    <section className="section">
      <div className="head center"><span className="eyebrow">Almost there</span><h2>Checkout</h2></div>

      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout-form">
          <h3>Delivery details</h3>
          <div className="two">
            {field("name", "Full name", { autoComplete: "name" })}
            {field("phone", "Mobile number", { inputMode: "numeric", maxLength: 10, autoComplete: "tel" })}
          </div>
          {field("email", "Email (optional)", { type: "email", autoComplete: "email" })}
          <label className={errors.address ? "err" : ""}>
            <span>Full address</span>
            <textarea rows={3} value={form.address} onChange={set("address")} autoComplete="street-address" />
            {errors.address && <em>{errors.address}</em>}
          </label>
          <div className="three">
            {field("city", "City")}
            {field("state", "State")}
            {field("pincode", "Pincode", { inputMode: "numeric", maxLength: 6 })}
          </div>
          <label>
            <span>Note for Astha (optional)</span>
            <textarea rows={2} value={form.note} onChange={set("note")} placeholder="Gift message, colour preferences, delivery date…" />
          </label>
          <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set("website")} />

          <h3>Payment</h3>
          <div className="pay">
            {online && (
              <label className={payment === "online" ? "on" : ""}>
                <input type="radio" name="pay" checked={payment === "online"} onChange={() => setPayment("online")} />
                <div><b>Pay online now</b><small>UPI, cards, netbanking & wallets, securely via Razorpay.</small></div>
              </label>
            )}
            {upiOk && <label className={payment === "upi" ? "on" : ""}>
              <input type="radio" name="pay" checked={payment === "upi"} onChange={() => setPayment("upi")} />
              <div><b>Pay by UPI after ordering</b><small>You'll get my UPI details right after placing the order.</small></div>
            </label>}
            <label className={payment === "cod" ? "on" : ""}>
              <input type="radio" name="pay" checked={payment === "cod"} onChange={() => setPayment("cod")} />
              <div><b>Confirm on WhatsApp</b><small>I'll message you to confirm and share payment options.</small></div>
            </label>
          </div>
          <p className="muted small">Made-to-order pieces are started once payment is confirmed.</p>
        </div>

        <aside className="summary">
          <h3>Your order</h3>
          {items.map((i) => (
            <div className="cart-row" key={i.key}>
              <Img src={i.image} alt="" />
              <div><b>{i.name}</b><small>{i.variant ? i.variant + " · " : ""}Qty {i.qty}{i.custom ? ` · for ${i.custom.recipient}` : ""}</small></div>
              <b>{inr(i.price * i.qty)}</b>
            </div>
          ))}

          <div className="coupon">
            {coupon ? (
              <p className="coupon-ok"> <b>{coupon.code}</b> applied <button type="button" className="link" onClick={() => { removeCoupon(); setCodeMsg(null); setCode(""); }}>Remove</button></p>
            ) : (
              <>
                <div className="coupon-row">
                  <input placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Discount code" />
                  <button type="button" className="btn small ghost" onClick={tryCode} disabled={!code.trim()}>Apply</button>
                </div>
                {codeMsg && !codeMsg.ok && <small className="news-err">{codeMsg.message}</small>}
              </>
            )}
          </div>

          <div className="sum"><span>Subtotal</span><b>{inr(subtotal)}</b></div>
          {discount > 0 && <div className="sum save"><span>Discount</span><b>−{inr(discount)}</b></div>}
          <div className="sum"><span>Shipping</span><b>{shipping ? inr(shipping) : "Free"}</b></div>
          <div className="sum big"><span>Total</span><b>{inr(total)}</b></div>
          {fail && <p className="error-box" role="alert">{fail}</p>}
          <button className="btn block" disabled={busy}>{busy ? "Please wait…" : payment === "online" ? `Pay ${inr(total)}` : `Place order · ${inr(total)}`}</button>
          <p className="muted small center"> We never see or store your card details. See our <Link to="/shipping-returns">shipping & returns</Link>.</p>
        </aside>
      </form>
    </section>
  );
}
