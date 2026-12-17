/* Price helpers: sale discounts, "from" price, and whether a product can be shown/sold */

export function discountPct(p, today = new Date()) {
  const d = Number(p?.discountPct) || 0;
  if (d <= 0) return 0;
  if (p.discountEnds && new Date(p.discountEnds + "T23:59:59") < today) return 0;
  return Math.min(90, d);
}

export const withDiscount = (price, p) => {
  const d = discountPct(p);
  return d ? Math.round(price * (1 - d / 100)) : price;
};

export const basePrice = (p) =>
  p.variants?.length ? Math.min(...p.variants.map((v) => Number(v.price) || Infinity)) : Number(p.price) || 0;

/* A product appears on the public site only when published AND it has a price */
export const isSellable = (p) => p.published !== false && Number.isFinite(basePrice(p)) && basePrice(p) > 0;
