// Creates a Razorpay order. Needs env vars RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (Netlify → Site settings → Environment variables).
export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !secret) return json({ error: "Payments not configured" }, 503);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
  const amount = Math.round(Number(body.amount));
  if (!Number.isFinite(amount) || amount < 100 || amount > 50_000_000) return json({ error: "Invalid amount" }, 400);

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${key}:${secret}`).toString("base64"),
    },
    body: JSON.stringify({ amount, currency: "INR", receipt: String(body.receipt || "").slice(0, 40) }),
  });
  const data = await res.json();
  if (!res.ok) return json({ error: data?.error?.description || "Razorpay error" }, 502);
  return json({ id: data.id, amount: data.amount, currency: data.currency });
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
