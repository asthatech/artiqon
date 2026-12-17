import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSite } from "../context/SiteContext";
import { BagIcon, HeartIcon } from "./Icons";

export default function Navbar() {
  const { count, setOpen } = useCart();
  const { wishlist } = useSite();
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);

  return (
    <header className="nav">
      <a href="#main" className="skip">Skip to content</a>
      <div className="nav-inner">
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>{menu ? "✕" : "☰"}</button>

        <nav className={"nav-links" + (menu ? " open" : "")} aria-label="Main">
          <NavLink to="/shop" onClick={close}>Shop</NavLink>
          <NavLink to="/shop?cat=custom-letters" onClick={close}>Custom letters</NavLink>
          <NavLink to="/custom-order" onClick={close}>Custom order</NavLink>
          <NavLink to="/vault" onClick={close}>Vault</NavLink>
          <NavLink to="/gallery" onClick={close}>Gallery</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
        </nav>

        <Link to="/" className="brand" onClick={close}>Artiqon</Link>

        <div className="nav-actions">
          <Link to="/wishlist" className="nav-btn" aria-label={`Wishlist (${wishlist.length})`}>
            <HeartIcon />{wishlist.length > 0 && <b className="badge">{wishlist.length}</b>}
          </Link>
          <button className="nav-btn" onClick={() => setOpen(true)} aria-label={`Open bag (${count} items)`}>
            <BagIcon /><span className="nav-text">Bag</span>{count > 0 && <b className="badge">{count}</b>}
          </button>
        </div>
      </div>
    </header>
  );
}
