import { BRAND } from "../config";

export function shippingFor(subtotalAfterDiscount, hasItems = true) {
  if (!hasItems || subtotalAfterDiscount >= BRAND.freeShippingAbove) return 0;
  return BRAND.shippingFlat;
}

/* Returns { ok, discount, message } for a coupon against a subtotal */
export function applyCoupon(coupon, subtotal, today = new Date()) {
  if (!coupon || !coupon.active) return { ok: false, discount: 0, message: "That code isn't valid." };
  if (coupon.expires && new Date(coupon.expires + "T23:59:59") < today) return { ok: false, discount: 0, message: "That code has expired." };
  if (subtotal < (coupon.minOrder || 0)) return { ok: false, discount: 0, message: `Spend ₹${coupon.minOrder} or more to use this code.` };
  const raw = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  const discount = Math.max(0, Math.min(raw, subtotal));
  return { ok: true, discount, message: `Code ${coupon.code} applied: you save ₹${discount}` };
}

export function stockLimit(product, variantLabel) {
  void variantLabel;
  return typeof product.stock === "number" ? product.stock : Infinity;
}
