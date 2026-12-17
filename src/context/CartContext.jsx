import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { applyCoupon } from "../lib/pricing";
import { shippingFor } from "../lib/pricing";
import { getCoupon } from "../lib/api";
import { track } from "../lib/analytics";

const CartContext = createContext(null);
const KEY = "aq_cart";

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const result = coupon ? applyCoupon(coupon, subtotal) : { ok: false, discount: 0 };
    const discount = result.ok ? result.discount : 0;
    const shipping = shippingFor(subtotal - discount, items.length > 0);
    return {
      items, open, setOpen, subtotal, discount, shipping, coupon: result.ok ? coupon : null,
      total: Math.max(0, subtotal - discount + shipping),
      count: items.reduce((s, i) => s + i.qty, 0),
      toast,
      add: (item) => {
        setToast({ msg: `${item.name} added to your bag`, id: Date.now() });
        track("add_to_cart", { currency: "INR", value: item.price * item.qty, items: [{ item_id: item.productId, item_name: item.name }] });
        setItems((prev) => {
          const limit = typeof item.stockLeft === "number" ? item.stockLeft : 10;
          const same = !item.custom && prev.find((p) => p.productId === item.productId && !p.custom && p.variant === item.variant);
          if (same) return prev.map((p) => (p === same ? { ...p, qty: Math.min(limit, p.qty + item.qty) } : p));
          return [...prev, { ...item, qty: Math.min(limit, item.qty), key: item.productId + "-" + Date.now() + Math.random().toString(36).slice(2, 5) }];
        });
      },
      remove: (key) => setItems((prev) => prev.filter((i) => i.key !== key)),
      setQty: (key, qty) =>
        setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(typeof i.stockLeft === "number" ? i.stockLeft : 10, qty)) } : i))),
      clear: () => { setItems([]); setCoupon(null); },
      redeem: async (code) => {
        const c = await getCoupon(code);
        const r = applyCoupon(c, subtotal);
        if (r.ok) setCoupon(c);
        return r;
      },
      removeCoupon: () => setCoupon(null),
    };
  }, [items, open, coupon, toast]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
