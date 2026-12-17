import { BRAND, FAQS } from "../config";

/* Free, instant, no-AI fallback. Answers common questions from your own FAQ and policies. */
const intents = () => [
  { keys: ["time capsule", "capsule", "open after", "open in a year", "next year", "future self", "poem", "memories", "open when"],
    text: "A time capsule letter is a letter or poem written today and sealed to be opened later: next New Year, a birthday, an anniversary or a date you choose. You share 5–10 key memories and Astha writes it by hand. It's for every age and gender: friends, family, partners, children or your future self.", handoff: false },
  { keys: ["deliver", "shipping", "ship", "courier", "arrive", "how long", "days", "dispatch"],
    text: `We deliver across India. Pieces are made to order (roughly 2–10 days depending on the item) and then shipped, usually in 3–7 working days. Shipping is free above ₹${BRAND.freeShippingAbove}, otherwise ₹${BRAND.shippingFlat}. Exact timing depends on the product and your pincode, so for a deadline please confirm on WhatsApp.`, handoff: true },
  { keys: ["pay", "payment", "upi", "cod", "cash", "card", "razorpay"],
    text: "You can place the order on the site and confirm payment with Astha on WhatsApp. UPI or online payment is offered at checkout when available. Made-to-order pieces are started once payment is confirmed.", handoff: false },
  { keys: ["return", "refund", "exchange", "cancel", "damaged", "wrong"],
    text: "Custom and personalised items can't be returned, but if something arrives damaged or different from your order, message us on WhatsApp within 48 hours with photos or an unboxing video and we'll repair, remake or refund it. Orders can be cancelled before making begins.", handoff: false },
  { keys: ["custom", "personalis", "personaliz", "bulk", "wedding", "corporate", "quote", "unique"],
    text: "For anything personalised or in bulk, use the Custom order page and tell us what you have in mind: we reply with a quote and timeline. You can also send reference photos on WhatsApp.", handoff: true },
  { keys: ["flower", "wilt", "fade", "bouquet", "forever"],
    text: "Our satin, pipe-cleaner and crochet flowers are handmade to last, so they never wilt. They stay as bright as the day you give them.", handoff: false },
  { keys: ["price", "cost", "how much", "discount", "offer", "coupon", "code"],
    text: "Prices are on each product page, and any discount codes appear at checkout. For custom pieces we quote after you share the details.", handoff: true },
  { keys: ["track", "where is my order", "status"],
    text: "You can track your order on the Track order page using your order number (it starts with AQ-).", handoff: false },
  { keys: ["contact", "whatsapp", "phone", "call", "email", "talk", "astha", "human"],
    text: "You can message Astha directly on WhatsApp, or email us. Tap the WhatsApp button below.", handoff: true },
];

const tokens = (s) => s.toLowerCase();

export function faqAnswer(question) {
  const q = tokens(question);
  let best = null, bestScore = 0;
  for (const it of intents()) {
    const score = it.keys.filter((k) => q.includes(k)).length;
    if (score > bestScore) { best = it; bestScore = score; }
  }
  for (const [fq, fa] of FAQS) {
    const words = fq.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").filter((w) => w.length > 3);
    const score = words.filter((w) => q.includes(w)).length / 2;
    if (score > bestScore + 0.5) { best = { text: fa, handoff: false }; bestScore = score; }
  }
  if (best && bestScore >= 1) return { text: best.text, handoff: best.handoff };
  return { text: "I'm not sure about that one, but Astha will be happy to help. Tap the WhatsApp button and she'll reply personally.", handoff: true };
}

/* Facts sent to the AI so it only answers from real store information */
export function buildFacts(products) {
  const list = products.slice(0, 90).map((p) => `${p.name} (${p.category}) ₹${p.price}${p.discountPct ? `, ${p.discountPct}% off` : ""}${p.customType && p.customType !== "none" ? ", personalised" : ""}`).join("\n");
  return [
    `Owner/maker: Astha Bansal. Brand: Artiqon, handmade letters, poems, forever flowers and keepsakes. Instagram @${BRAND.instagram}. WhatsApp ${BRAND.whatsapp}. Email ${BRAND.email}.`,
    `Shipping: across India; free above ₹${BRAND.freeShippingAbove}, otherwise ₹${BRAND.shippingFlat}. Typical making time 2–10 days depending on item, plus 3–7 working days delivery.`,
    "Returns: no returns on custom/personalised items; damaged or wrong items reported within 48 hours with photos/video are repaired, remade or refunded. Cancel before making starts.",
    "Payment: order on the site, then pay by UPI/online if shown at checkout or confirm on WhatsApp. Made-to-order pieces start after payment is confirmed.",
    "Time capsule letters: customer shares 5–10 key memories, recipient, age group and open-on date; Astha writes a letter or poem by hand and seals it. For any age and gender.",
    "FAQ:\n" + FAQS.map(([q, a]) => `Q: ${q}\nA: ${a}`).join("\n"),
    "Products currently on the site:\n" + list,
  ].join("\n\n");
}
