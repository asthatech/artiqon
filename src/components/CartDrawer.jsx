import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { inr } from "../lib/format";
import { BRAND } from "../config";
import Img from "./Img";

export default function CartDrawer() {
  const { items, open, setOpen, subtotal, discount, shipping, total, remove, setQty } = useCart();
  const toFree = Math.max(0, BRAND.freeShippingAbove - (subtotal - discount));

  return (
    <>
      <div className={"drawer-backdrop" + (open ? " show" : "")} onClick={() => setOpen(false)} />
      <aside className={"drawer" + (open ? " open" : "")} aria-hidden={!open} aria-label="Shopping bag">
        <div className="drawer-head">
          <h3>Your bag</h3>
          <button onClick={() => setOpen(false)} aria-label="Close cart">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <p className="script">Nothing here yet</p>
            <Link to="/shop" className="btn" onClick={() => setOpen(false)}>Start browsing</Link>
          </div>
        ) : (
          <>
            {toFree > 0 ? (
              <div className="ship-note">Add {inr(toFree)} more for <b>free shipping</b> </div>
            ) : (
              <div className="ship-note ok">You've unlocked <b>free shipping</b> </div>
            )}

            <div className="drawer-items">
              {items.map((i) => (
                <div className="cart-row" key={i.key}>
                  <Img src={i.image} alt="" />
                  <div>
                    <b>{i.name}</b>
                    {i.variant && <small>{i.variant}</small>}
                    {i.custom && <small>Customised for {i.custom.recipient}</small>}
                    <div className="qty">
                      <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                      <button className="link" onClick={() => remove(i.key)}>Remove</button>
                    </div>
                  </div>
                  <b>{inr(i.price * i.qty)}</b>
                </div>
              ))}
            </div>

            <div className="drawer-foot">
              <div className="sum"><span>Subtotal</span><b>{inr(subtotal)}</b></div>
              {discount > 0 && <div className="sum save"><span>Discount</span><b>−{inr(discount)}</b></div>}
              <div className="sum"><span>Shipping</span><b>{shipping ? inr(shipping) : "Free"}</b></div>
              <div className="sum big"><span>Total</span><b>{inr(total)}</b></div>
              <Link to="/checkout" className="btn block" onClick={() => setOpen(false)}>Checkout →</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
