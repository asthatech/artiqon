import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStoreProducts } from "../lib/api";
import { useSite } from "../context/SiteContext";
import ProductCard from "../components/ProductCard";
import { usePageMeta } from "../lib/seo";

export default function Wishlist() {
  usePageMeta("Wishlist");
  const { wishlist } = useSite();
  const [products, setProducts] = useState(null);
  useEffect(() => {
    let alive = true;
    getStoreProducts().then((p) => alive && setProducts(p)).catch(() => alive && setProducts([]));
    return () => { alive = false; };
  }, []);
  const list = (products || []).filter((p) => wishlist.includes(p.id));
  return (
    <section className="section">
      <div className="head center"><span className="eyebrow">Saved for later</span><h2>Your wishlist</h2></div>
      {products === null ? <p className="center muted">Loading…</p> : list.length === 0 ? (
        <div className="center"><p className="muted">Tap the on any piece to save it here.</p><Link to="/shop" className="btn">Browse gifts</Link></div>
      ) : <div className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </section>
  );
}
