import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getStoreProducts } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { CATEGORIES } from "../config";
import { usePageMeta } from "../lib/seo";

const PRICE = { any: [0, Infinity], u500: [0, 500], mid: [500, 1000], hi: [1000, Infinity] };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "all";
  const collection = params.get("collection") || "";
  usePageMeta(collection || CATEGORIES.find((c) => c.id === cat)?.label || "Shop", "Browse handmade gifts from Artiqon: custom letters, bouquets, art and keepsakes.");
  const [products, setProducts] = useState(null);
  const [sort, setSort] = useState("featured");
  const [q, setQ] = useState(params.get("q") || "");
  const [price, setPrice] = useState("any");
  const [inStock, setInStock] = useState(false);

  useEffect(() => {
    let alive = true;
    getStoreProducts().then((p) => alive && setProducts(p)).catch(() => alive && setProducts([]));
    return () => { alive = false; };
  }, []);

  const collections = useMemo(() => [...new Set((products || []).map((p) => p.collection).filter(Boolean))], [products]);

  const list = useMemo(() => {
    const [lo, hi] = PRICE[price];
    let out = (products || []).filter((p) =>
      (cat === "all" || p.category === cat) &&
      (!collection || p.collection === collection) &&
      p.price >= lo && p.price < hi &&
      (!inStock || (p.inStock && p.stock !== 0))
    );
    if (q.trim()) out = out.filter((p) => (p.name + p.description).toLowerCase().includes(q.toLowerCase()));
    if (sort === "low") out = [...out].sort((a, b) => a.price - b.price);
    else if (sort === "high") out = [...out].sort((a, b) => b.price - a.price);
    else out = [...out].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return out;
  }, [products, cat, collection, sort, q, price, inStock]);

  const active = CATEGORIES.find((c) => c.id === cat);
  const setCat = (c) => { setQ(""); setParams(c === "all" ? {} : { cat: c }); };

  return (
    <section className="section">
      <div className="head center">
        <span className="eyebrow">{collection ? "Collection" : active ? active.blurb : "Handmade with love"}</span>
        <h2>{collection || (active ? active.label : "The collection")}</h2>
      </div>

      <div className="chips" role="tablist">
        <button className={cat === "all" && !collection ? "on" : ""} onClick={() => setCat("all")}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>
      {collections.length > 0 && (
        <div className="chips small-chips">
          {collections.map((c) => (
            <button key={c} className={collection === c ? "on" : ""} onClick={() => setParams(collection === c ? {} : { collection: c })}> {c}</button>
          ))}
        </div>
      )}

      <div className="toolbar">
        <input placeholder="Search gifts…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Price range">
          <option value="any">Any price</option><option value="u500">Under ₹500</option>
          <option value="mid">₹500 – ₹1,000</option><option value="hi">₹1,000 & above</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
        <label className="tick-filter"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
      </div>

      {products === null ? <p className="center muted">Loading…</p> : list.length === 0 ? (
        <p className="center muted">Nothing matches those filters. Try clearing one</p>
      ) : (
        <>
          <p className="center muted small">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
          <div className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </>
      )}
    </section>
  );
}
