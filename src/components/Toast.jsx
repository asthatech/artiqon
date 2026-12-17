import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

export default function Toast() {
  const { toast, setOpen } = useCart();
  const [shownId, setShownId] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const show = setTimeout(() => setShownId(toast.id), 0);
    const hide = setTimeout(() => setShownId(null), 3800);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [toast]);

  const visible = toast && shownId === toast.id;
  return (
    <div className={"toast" + (visible ? " show" : "")} role="status" aria-live="polite">
      <span>{toast?.msg}</span>
      <button onClick={() => { setOpen(true); setShownId(null); }}>View bag</button>
    </div>
  );
}
