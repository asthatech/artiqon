import { Link } from "react-router-dom";
import { BRAND } from "../config";
import Newsletter from "./Newsletter";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <span className="brand-name">Artiqon</span>
          <p>Handcrafted gifts, custom letters and keepsakes, made one at a time by {BRAND.founder}.</p>
          <div className="footer-news"><Newsletter /></div>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop?cat=custom-letters">Custom Letters</Link>
          <Link to="/shop?cat=bouquet-letters">Bouquet Letters</Link>
          <Link to="/shop?cat=satin-bouquets">Satin Bouquets</Link>
          <Link to="/shop">Everything</Link>
        </div>
        <div>
          <h4>Say hi</h4>
          <a href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer">@{BRAND.instagram}</a>
          <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a>
          <Link to="/about">Meet the artist</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/reviews">Reviews</Link>
          <Link to="/custom-order">Custom order</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/track">Track your order</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/shipping-returns">Shipping & returns</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms of service</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Artiqon. Made with in India. Sample photos by Pexels.</span>
        <Link to="/admin" className="admin-link">Admin</Link>
      </div>
    </footer>
  );
}
