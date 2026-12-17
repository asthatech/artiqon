import { Link } from "react-router-dom";
import { BRAND } from "../config";
import { usePageMeta } from "../lib/seo";

/* NOTE: These are sensible starting policies for a handmade, made-to-order shop.
   Read them once and edit anything that doesn't match how YOU want to run Artiqon. */

const PAGES = {
  shipping: {
    title: "Shipping & Returns",
    desc: "Delivery times, shipping charges and our returns policy for handmade orders.",
    body: () => (
      <>
        <h3>Making time</h3>
        <p>Every Artiqon piece is handmade to order. Please allow <b>{BRAND.makingDays}</b> to create your gift after your payment is confirmed. Custom letters and bouquet letters with tight deadlines: mention the date in your order and we'll tell you honestly if it's possible.</p>
        <h3>Delivery</h3>
        <p>We deliver across India. Delivery usually takes <b>{BRAND.deliveryDays}</b> after dispatch, depending on your location. You'll receive updates on WhatsApp, and you can check progress any time on the <Link to="/track">Track order</Link> page.</p>
        <h3>Shipping charges</h3>
        <p>Shipping is free on orders above ₹{BRAND.freeShippingAbove}. Below that, a flat fee of ₹{BRAND.shippingFlat} applies.</p>
        <h3>Returns & exchanges</h3>
        <p>Because every piece is personalised and made just for you, <b>we can't accept returns or exchanges on custom items</b> (time capsule letters, custom letters, bouquet letters, poems, portraits and name-based pieces).</p>
        <p>Time capsule letters are sealed with an "open on" date. Please double-check the memories, names and date you share before ordering.</p>
        <p>If something arrives <b>damaged or different from what you ordered</b>, please message us on WhatsApp within <b>48 hours of delivery</b> with an unboxing video or clear photos. We'll happily repair, remake or refund it.</p>
        <h3>Cancellations</h3>
        <p>You can cancel before we start making your piece. Once work has begun on a custom order, it can't be cancelled.</p>
        <h3>Refunds</h3>
        <p>Approved refunds are returned to the original payment method within 5–7 working days.</p>
        <p>Questions? <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a> or <Link to="/contact">contact us</Link>.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy Policy",
    desc: "How Artiqon collects, uses and protects your information.",
    body: () => (
      <>
        <p>Your privacy matters to us. This page explains what we collect and why.</p>
        <h3>What we collect</h3>
        <p>When you place an order or contact us we collect your name, phone number, delivery address, email (optional) and the personalisation details you give us (such as names and messages for letters).</p>
        <h3>How we use it</h3>
        <p>Only to make and deliver your order, confirm details with you on WhatsApp or email, and answer your questions. We never sell your information.</p>
        <h3>Payments</h3>
        <p>We don't collect card or bank details on this website. UPI payments are made directly in your own UPI app.</p>
        <h3>Our chat assistant</h3>
        <p>The chat assistant on this site may use AI to answer questions. Please don't type phone numbers, addresses or payment details into the chat. Messages may be processed by an AI provider, and replies can occasionally be wrong. We confirm orders and prices ourselves on WhatsApp.</p>
        <h3>Who can see your data</h3>
        <p>Your order details are stored securely with our database provider (Google Firebase) and are visible only to Artiqon. We share your name, phone and address with our courier partner solely to deliver your parcel.</p>
        <h3>Your choices</h3>
        <p>You can ask us to correct or delete your information at any time by contacting <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of Service",
    desc: "The terms for ordering from Artiqon.",
    body: () => (
      <>
        <h3>Orders</h3>
        <p>An order is confirmed once we've confirmed it with you on WhatsApp or email and payment (if applicable) is received. We may decline or cancel an order if we can't fulfil it, in which case you'll be refunded in full.</p>
        <h3>Handmade products</h3>
        <p>Each piece is handmade, so small variations in colour, size and finish are natural and part of the charm. Photos on the site are representative.</p>
        <h3>Personalised orders</h3>
        <p>Please double-check names, dates and messages when ordering. We create your piece exactly as you submit it, so we can't be responsible for spelling or detail mistakes in the information provided.</p>
        <h3>Prices</h3>
        <p>All prices are in Indian Rupees (₹) and include applicable taxes unless stated. We may change prices at any time; confirmed orders are not affected.</p>
        <h3>Our artwork</h3>
        <p>All designs, photos and written content on this site belong to Artiqon and may not be copied or reused without permission.</p>
        <p>See also our <Link to="/shipping-returns">Shipping & Returns</Link> and <Link to="/privacy">Privacy Policy</Link>.</p>
      </>
    ),
  },
};

export default function Policy({ page }) {
  const p = PAGES[page];
  usePageMeta(p.title, p.desc);
  return (
    <section className="section narrow policy">
      <div className="head center"><span className="eyebrow">Artiqon</span><h2>{p.title}</h2></div>
      {p.body()}
      <p className="muted small">Last updated: {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
    </section>
  );
}
