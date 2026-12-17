import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProduct } from "../lib/api";
import { useCart } from "../context/CartContext";
import { useSite } from "../context/SiteContext";
import { inr } from "../lib/format";
import { discountPct, withDiscount } from "../lib/price";
import { BRAND, CATEGORIES, CUSTOM_FIELDS } from "../config";
import { usePageMeta } from "../lib/seo";
import { track } from "../lib/analytics";
import Img from "../components/Img";

export default function ProductRoute() {
  const { id } = useParams();
  return <ProductView key={id} id={id} />;
}

function ProductView({ id }) {
  const [product, setProduct] = useState(undefined);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState("");
  const [custom, setCustom] = useState({});
  const [errors, setErrors] = useState({});
  const [shared, setShared] = useState(false);
  const { add } = useCart();
  const { wishlist, toggleWish } = useSite();
  const navigate = useNavigate();
  usePageMeta(product?.name, product?.description?.slice(0, 155));

  useEffect(() => {
    let alive = true;
    getProduct(id).then((p) => {
      if (!alive) return;
      setProduct(p);
      if (p) {
        if (p.variants?.length) setVariant(p.variants[0].label);
        track("view_item", { currency: "INR", value: p.price, items: [{ item_id: p.id, item_name: p.name }] });
      }
    }).catch(() => alive && setProduct(null));
    return () => { alive = false; };
  }, [id]);

  if (product === undefined) return <section className="section center muted">Loading…</section>;
  if (product === null || product.published === false)
    return (
      <section className="section center">
        <h2>We couldn't find that piece</h2>
        <Link to="/shop" className="btn">Back to shop</Link>
      </section>
    );

  const fields = CUSTOM_FIELDS[product.customType] || [];
  const cat = CATEGORIES.find((c) => c.id === product.category);
  const images = product.images?.length ? product.images : [product.thumb];
  const chosen = product.variants?.find((v) => v.label === variant);
  const listPrice = chosen ? chosen.price : product.price;
  const off = discountPct(product);
  const price = withDiscount(listPrice, product);
  const soldOut = !product.inStock || product.stock === 0;
  const maxQty = typeof product.stock === "number" ? Math.max(1, product.stock) : 10;
  const liked = wishlist.includes(product.id);

  const validate = () => {
    const e = {};
    fields.forEach((f) => {
      if (f.required && !String(custom[f.name] || "").trim()) e[f.name] = "Required";
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildItem = () => ({
    productId: product.id,
    name: product.name,
    price,
    variant: chosen?.label,
    image: product.thumb || images[0],
    qty,
    stockLeft: product.stock,
    custom: fields.length ? { ...custom } : undefined,
  });

  const addToCart = () => { if (validate()) add(buildItem()); };
  const buyNow = () => { if (validate()) { add(buildItem()); navigate("/checkout"); } };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else { await navigator.clipboard.writeText(url); setShared(true); setTimeout(() => setShared(false), 2000); }
    } catch { /* cancelled */ }
  };

  const waText = encodeURIComponent(
    `Hi Artiqon! I'm interested in "${product.name}"${chosen ? " (" + chosen.label + ")" : ""} (${inr(price)}).` +
      (fields.length ? "\n" + fields.filter((f) => custom[f.name]).map((f) => `${f.label}: ${custom[f.name]}`).join("\n") : "")
  );

  return (
    <section className="section product">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org", "@type": "Product",
            name: product.name, description: product.description, image: images.slice(0, 3),
            brand: { "@type": "Brand", name: BRAND.name },
            offers: { "@type": "Offer", priceCurrency: "INR", price, availability: soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
          }),
        }}
      />
      <div className="crumbs"><Link to="/shop">Shop</Link> / <Link to={`/shop?cat=${product.category}`}>{cat?.label}</Link></div>

      <div className="product-grid">
        <div className="gallery">
          <div className="gallery-main"><Img src={images[img]} alt={product.name} label={product.name} eager /></div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                <button key={i} className={i === img ? "on" : ""} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}><Img src={src.replace("w=800", "w=200")} alt="" /></button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <span className="eyebrow">{cat?.label}{product.collection ? ` · ${product.collection}` : ""}</span>
          <h1>{product.name}</h1>
          <div className="price">{off ? <><s className="was">{inr(listPrice)}</s> {inr(price)} <span className="off-badge">{off}% off</span></> : inr(price)}</div>
          <p className="desc">{product.description}</p>
          {!soldOut && typeof product.stock === "number" && product.stock <= 5 && <p className="low-stock">Only {product.stock} left, made in small batches</p>}

          {product.variants?.length > 0 && (
            <div className="variants" role="radiogroup" aria-label="Options">
              {product.variants.map((v) => (
                <button key={v.label} role="radio" aria-checked={variant === v.label} className={variant === v.label ? "on" : ""} onClick={() => setVariant(v.label)}>
                  {v.label}<small>{inr(withDiscount(v.price, product))}</small>
                </button>
              ))}
            </div>
          )}

          {fields.length > 0 && (
            <div className="custom-box">
              <h3>Make it yours</h3>
              {fields.map((f) => (
                <label key={f.name} className={errors[f.name] ? "err" : ""}>
                  <span>{f.label}{f.required && " *"}</span>
                  {f.type === "textarea" ? (
                    <textarea rows={4} placeholder={f.placeholder} value={custom[f.name] || ""} onChange={(e) => setCustom({ ...custom, [f.name]: e.target.value })} />
                  ) : f.type === "select" ? (
                    <select value={custom[f.name] || ""} onChange={(e) => setCustom({ ...custom, [f.name]: e.target.value })}>
                      <option value="">Choose…</option>
                      {f.options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type={f.type} placeholder={f.placeholder} value={custom[f.name] || ""} onChange={(e) => setCustom({ ...custom, [f.name]: e.target.value })} />
                  )}
                  {errors[f.name] && <em>{errors[f.name]}</em>}
                </label>
              ))}
            </div>
          )}

          {!soldOut ? (
            <>
              <div className="buy-row">
                <div className="qty big">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(Math.min(maxQty, qty + 1))} aria-label="Increase">+</button>
                </div>
                <button className="btn" onClick={addToCart}>Add to bag</button>
                <button className="btn dark" onClick={buyNow}>Buy now</button>
              </div>
              <a className="wa-link" target="_blank" rel="noreferrer" href={`https://wa.me/${BRAND.whatsapp}?text=${waText}`}> Prefer to chat first? Message me on WhatsApp</a>
            </>
          ) : (
            <p className="muted">This piece is sold out right now. <Link to="/custom-order" style={{ textDecoration: "underline" }}>Request a custom one</Link>.</p>
          )}

          <div className="actions-row">
            <button className="link" onClick={() => toggleWish(product.id)}>{liked ? "♥ Saved to wishlist" : "♡ Save to wishlist"}</button>
            <button className="link" onClick={share}>{shared ? "Link copied ✓" : "↗ Share"}</button>
          </div>

          <ul className="perks">
            <li>Handmade to order: ready in about {product.leadDays || "3–7"} days, then 3–7 working days delivery</li>
            <li>Gift-ready packaging included</li>
            <li>Free shipping above {inr(BRAND.freeShippingAbove)}</li>
            <li>Custom items can't be returned · <Link to="/shipping-returns" style={{ textDecoration: "underline" }}>Shipping & returns</Link></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
