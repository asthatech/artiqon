import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getGallery } from "../lib/api";
import { GALLERY_CATEGORIES } from "../config";
import { usePageMeta } from "../lib/seo";

export default function Gallery() {
  usePageMeta("Gallery", "A look at Artiqon's handmade letters, bouquets, pop art, sketches and keepsakes.");
  const [items, setItems] = useState(null);
  const [cat, setCat] = useState("All");
  const [view, setView] = useState(null);

  useEffect(() => {
    let alive = true;
    getGallery().then((g) => alive && setItems(g)).catch(() => alive && setItems([]));
    return () => { alive = false; };
  }, []);

  const shown = (items || []).filter((g) => cat === "All" || g.category === cat);

  return (
    <section className="section">
      <div className="head center"><span className="eyebrow">The portfolio</span><h2>Work from my <em>studio</em></h2>
        <p className="muted">A peek at pieces I've made for lovely people. Want something similar? <Link to="/shop" style={{ textDecoration: "underline" }}>Browse the shop</Link>.</p></div>

      <div className="chips">
        {["All", ...GALLERY_CATEGORIES].map((c) => (
          <button key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      {items === null ? <p className="center muted">Loading…</p> : shown.length === 0 ? (
        <p className="center muted">New work is being added to the gallery soon</p>
      ) : (
        <div className="masonry">
          {shown.map((g) => (
            <button key={g.id} className="m-item" onClick={() => setView(g)}>
              <img src={g.thumb || g.image} alt={g.title || "Artiqon artwork"} loading="lazy" />
              {g.title && <span>{g.title}</span>}
            </button>
          ))}
        </div>
      )}

      {view && (
        <div className="lightbox" onClick={() => setView(null)}>
          <button aria-label="Close">✕</button>
          <img src={view.image} alt={view.title || ""} onClick={(e) => e.stopPropagation()} />
          {view.title && <p>{view.title}</p>}
        </div>
      )}
    </section>
  );
}
