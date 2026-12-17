import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getVault } from "../lib/api";
import { liveUnits, recentlySold, shuffle, LIVE_SLOTS } from "../lib/vault";
import { STOCK, px } from "../lib/stock";
import { useCart } from "../context/CartContext";
import { inr } from "../lib/format";
import { usePageMeta } from "../lib/seo";
import Img from "../components/Img";

/* Preview only (/vault?preview=1): free stock photos to see the layout. Never saved, never for sale. */
function previewUnits() {
  const pool = [...STOCK.bouquet, ...STOCK.bouquetLetter, ...STOCK.crochet, ...STOCK.popArt];
  const names = ["Blush satin rose", "Ivory ribbon posy", "Peach pipe-cleaner bloom", "Lilac satin bouquet", "Golden hour blooms", "Crochet daisy cluster"];
  const live = Array.from({ length: LIVE_SLOTS }, (_, i) => ({
    id: "PREVIEW-" + i, name: names[i % names.length] + " " + (i + 1), price: 499 + (i % 5) * 150,
    photo: px(pool[i % pool.length], 800), description: "Preview card: a sample layout, not a real bouquet.", status: "live", order: i,
  }));
  const queued = Array.from({ length: 4 }, (_, i) => ({ id: "NEXT-" + i, status: "queued", order: 100 + i }));
  return [...live, ...queued];
}

export default function Vault() {
  usePageMeta("Bouquet Vault", "One-of-a-kind handmade bouquets. Each one is made once, then it's gone. Browse the vault and bring one home.");
  const preview = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("preview");
  const [units, setUnits] = useState(null);
  const [open, setOpen] = useState(null);
  // fresh random order on every visit (presentation only, every item is real)
  const [order] = useState(() => Math.random());

  useEffect(() => {
    let alive = true;
    const load = preview ? Promise.resolve(previewUnits()) : getVault();
    load.then((u) => alive && setUnits(u)).catch(() => alive && setUnits([]));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const live = useMemo(() => (units ? shuffle(preview ? units.filter((u) => u.status === "live") : liveUnits(units), () => order) : []), [units, order, preview]);
  const next = useMemo(() => (units ? units.filter((u) => u.status === "queued").slice(0, 6) : []), [units]);
  const sold = useMemo(() => (units ? recentlySold(units) : []), [units]);

  if (units === null) return <section className="section center muted">Opening the vault…</section>;

  return (
    <section className="vault-page">
      <div className="vault-head">
        <span className="label">The Bouquet Vault</span>
        <h1>Made once. <em>Then gone.</em></h1>
        <p>Every bouquet here is one of a kind, handmade by Astha. When someone brings one home, it leaves the vault for good and the next one rolls in. Swipe sideways to browse.</p>
      </div>

      {live.length === 0 ? (
        <div className="vault-empty">
          <p>The vault is being restocked. Check back soon, or <Link to="/custom-order" className="arrow-link">request a bouquet of your own</Link>.</p>
        </div>
      ) : (
        <>
          {preview && <p className="demo-banner" style={{ textAlign: "center", margin: "0 var(--pad) 12px" }}>PREVIEW ONLY: sample photos, not real bouquets, not for sale.</p>}
          <p className="vault-hint" aria-hidden="true">← swipe →</p>
          <div className="vault-track" role="list" aria-label="Bouquets in the vault">
            {live.map((u, i) => (
              <button key={u.id} role="listitem" className={"vault-card" + (i % 2 ? " tilt-b" : " tilt-a")} onClick={() => (preview ? null : setOpen(u))} disabled={preview}>
                <div className="arch"><Img src={u.photo} alt={u.name} label={u.name} /></div>
                <div className="vault-meta">
                  <b>{u.name}</b>
                  <span>{inr(u.price)}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {!preview && next.length > 0 && live.length > 0 && (
        <div className="vault-sold">
          <span className="label">Next to arrive</span>
          <div className="vault-track sold-track" aria-label="Upcoming bouquets, not yet available">
            {next.map((u) => (
              <div key={u.id} className="vault-card upcoming" aria-hidden="true">
                <div className="arch"><span className="upcoming-tag">Coming soon</span></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sold.length > 0 && (
        <div className="vault-sold">
          <span className="label">Just left the vault</span>
          <div className="vault-track sold-track">
            {sold.map((u) => (
              <div key={u.id} className="vault-card gone" aria-label={`${u.name}, sold`}>
                <div className="arch"><Img src={u.photo} alt="" label={u.name} /><span className="gone-stamp">Sold</span></div>
                <div className="vault-meta"><b>{u.name}</b></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {open && <VaultSheet unit={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function VaultSheet({ unit, onClose }) {
  const { add, setOpen } = useCart();
  const addToBag = () => {
    add({ productId: unit.id, name: unit.name, price: Number(unit.price), image: unit.photo, qty: 1, stockLeft: 1 });
    setOpen(true);
    onClose();
  };
  return (
    <div className="vault-sheet" role="dialog" aria-modal="true" aria-label={unit.name} onClick={onClose}>
      <div className="vault-sheet-in" onClick={(e) => e.stopPropagation()}>
        <button className="sheet-x" onClick={onClose} aria-label="Close">✕</button>
        <div className="arch big"><Img src={unit.photo} alt={unit.name} label={unit.name} eager /></div>
        <div>
          <span className="label">One of one</span>
          <h2>{unit.name}</h2>
          <div className="price">{inr(unit.price)}</div>
          {unit.description && <p className="muted">{unit.description}</p>}
          <p className="small muted">Only one exists. Once it's gone, it's gone. Handmade, gift-ready, delivered across India.</p>
          <button className="btn block" onClick={addToBag}>Add to bag</button>
        </div>
      </div>
    </div>
  );
}
