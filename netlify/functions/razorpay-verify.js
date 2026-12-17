// Verifies a Razorpay payment signature so we know the payment really happened.
import { createHmac, timingSafeEqual } from "node:crypto";

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return json({ verified: false, error: "Payments not configured" }, 503);

  let b;
  try { b = await req.json(); } catch { return json({ verified: false }, 400); }
  if (!b.razorpay_order_id || !b.razorpay_payment_id || !b.razorpay_signature) return json({ verified: false }, 400);

  const expected = createHmac("sha256", secret).update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest("hex");
  const a = Buffer.from(expected);
  const c = Buffer.from(String(b.razorpay_signature));
  const verified = a.length === c.length && timingSafeEqual(a, c);
  return json({ verified }, verified ? 200 : 400);
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
