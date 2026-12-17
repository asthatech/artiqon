import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSettings } from "../lib/api";
import { BRAND, SITE_DEFAULTS } from "../config";

const SiteContext = createContext({ settings: SITE_DEFAULTS, wishlist: [], toggleWish: () => {} });
const WKEY = "aq_wishlist";

/* Contact details & shipping can be changed from /admin → Settings without touching code */
function applyBrand(s) {
  ["whatsapp", "email", "instagram", "upiId", "orderWebhook"].forEach((k) => { if (String(s[k] || "").trim()) BRAND[k] = String(s[k]).trim(); });
  ["freeShippingAbove", "shippingFlat"].forEach((k) => { if (s[k] !== "" && s[k] != null && !Number.isNaN(Number(s[k]))) BRAND[k] = Number(s[k]); });
}

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(SITE_DEFAULTS);
  const [ready, setReady] = useState(typeof window === "undefined");
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch { return []; }
  });

  useEffect(() => {
    let alive = true;
    const guard = setTimeout(() => alive && setReady(true), 1500);
    getSettings().then((s) => {
      if (!alive) return;
      applyBrand(s);
      setSettings(s);
      setReady(true);
    });
    return () => { alive = false; clearTimeout(guard); };
  }, []);

  useEffect(() => {
    localStorage.setItem(WKEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const value = useMemo(
    () => ({ settings, wishlist, toggleWish: (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])) }),
    [settings, wishlist]
  );
  return <SiteContext.Provider value={value}>{ready ? children : null}</SiteContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSite = () => useContext(SiteContext);
