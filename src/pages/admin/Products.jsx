import { useEffect, useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { bulkUpdateProducts, deleteProduct, getProducts, importProducts, parseUploadRow, saveProduct, seedCatalogue } from "../../lib/api";
import { CATEGORIES } from "../../config";
import { basePrice } from "../../lib/price";
import { resizeImage } from "../../lib/image";
import Img from "../../components/Img";
import { downloadCsv } from "./util";

const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;
const emptyProduct = { name: "", category: CATEGORIES[0].id, price: "", description: "", customType: "none", inStock: true, featured: false, published: true, images: [], thumb: "", collection: "", stock: "", variants: [], discountPct: "", discountEnds: "" };

export default function Products() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null);
  const [edits, setEdits] = useState({});
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [view, setView] = useState("all");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const refresh = () => getProducts().then(setProducts).catch(() => setProducts([]));
  useEffect(() => {
    let alive = true;
    getProducts().then((p) => alive && setProducts(p)).catch(() => alive && setProducts([]));
    return () => { alive = false; };
  }, []);

  const val = (p, k) => (edits[p.id] && k in edits[p.id] ? edits[p.id][k] : p[k]);
  const setEdit = (id, k, v) => setEdits((e) => ({ ...e, [id]: { ...(e[id] || {}), [k]: v } }));

  const shown = useMemo(() => (products || []).filter((p) => {
    if (cat !== "all" && p.category !== cat) return false;
    if (q.trim() && !(p.name + " " + (p.sku || p.id)).toLowerCase().includes(q.toLowerCase())) return false;
    const price = Number(val(p, "price")) || basePrice(p);
    const live = val(p, "published") !== false && price > 0;
    if (view === "draft") return !live;
    if (view === "live") return live;
    if (view === "sale") return Number(val(p, "discountPct")) > 0;
    if (view === "low") return typeof val(p, "stock") === "number" && val(p, "stock") <= 3;
    if (view === "stock") return p.stockPhoto === true;
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [products, cat, q, view, edits]);

  if (editing) return <ProductForm initial={editing} onDone={() => { setEditing(null); refresh(); }} />;
  if (products === null) return <p className="muted center">Loading…</p>;

  const pending = Object.keys(edits).length;
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(""), 5000); };

  const save = async () => {
    setBusy(true);
    try {
      const changes = Object.entries(edits).map(([id, e]) => {
        const patch = { ...e };
        if ("price" in patch) patch.price = patch.price === "" || patch.price == null ? null : Number(patch.price);
        if ("discountPct" in patch) patch.discountPct = Number(patch.discountPct) || 0;
        if ("stock" in patch) patch.stock = patch.stock === "" || patch.stock == null ? null : Math.max(0, Number(patch.stock));
        return { id, patch };
      });
      await bulkUpdateProducts(changes);
      setEdits({});
      await refresh();
      flash(`Saved ${changes.length} product${changes.length === 1 ? "" : "s"}.`);
    } catch (e) {
      console.error(e);
      flash("Couldn't save. Check you're logged in as admin.");
    }
    setBusy(false);
  };

  const applyDiscount = () => {
    const n = window.prompt(`Apply what % discount to the ${shown.length} products shown? (0 clears it)`, "10");
    if (n === null) return;
    const pct = Math.max(0, Math.min(90, Number(n) || 0));
    shown.forEach((p) => setEdit(p.id, "discountPct", pct));
    flash(`Discount of ${pct}% staged on ${shown.length} products. Press "Save changes" to apply.`);
  };

  const publishPriced = () => {
    let n = 0;
    shown.forEach((p) => { if ((Number(val(p, "price")) || basePrice(p)) > 0 && val(p, "published") === false) { setEdit(p.id, "published", true); n++; } });
    flash(`${n} priced products staged to publish. Press "Save changes".`);
  };

  const loadCatalogue = async () => {
    setBusy(true);
    try { const n = await seedCatalogue(); await refresh(); flash(`Added ${n} catalogue products as drafts. Set prices, then publish.`); }
    catch (e) { console.error(e); flash("Couldn't load the catalogue. Check Firebase and your admin login."); }
    setBusy(false);
  };

  const onFile = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: async (res) => {
        const rows = res.data.filter((r) => String(r.sku || "").trim());
        if (!rows.length) return flash("No rows found. Export the 'Website Upload' sheet as CSV and try again.");
        const ids = new Set(products.map((p) => p.id));
        const adds = rows.filter((r) => !ids.has(parseUploadRow(r).id)).length;
        if (!window.confirm(`Import ${rows.length} products (${adds} new, ${rows.length - adds} updates)? Photos you uploaded yourself are kept.`)) return;
        setBusy(true);
        try { const out = await importProducts(rows); await refresh(); flash(`Imported ${out.total} products (${out.added} new).`); }
        catch (err) { console.error(err); flash("Import failed. Check your admin login and the CSV columns."); }
        setBusy(false);
      },
    });
  };

  const exportCsv = () => downloadCsv("artiqon-products.csv", [
    ["sku", "name", "category", "price", "discount_percent", "stock", "published", "featured"],
    ...products.map((p) => [p.sku || p.id, p.name, p.category, val(p, "price") ?? "", val(p, "discountPct") || 0, val(p, "stock") ?? "", val(p, "published") === false ? "No" : "Yes", p.featured ? "Yes" : "No"]),
  ]);

  const counts = {
    live: products.filter((p) => p.published !== false && basePrice(p) > 0).length,
    draft: products.filter((p) => !(p.published !== false && basePrice(p) > 0)).length,
  };

  return (
    <>
      <div className="admin-actions">
        <button className="btn" onClick={() => setEditing(emptyProduct)}>+ Add product</button>
        <button className="btn ghost" onClick={() => fileRef.current.click()} disabled={busy}>Import CSV</button>
        <button className="btn ghost" onClick={exportCsv}>Export CSV</button>
        {products.length < 10 && <button className="btn ghost" onClick={loadCatalogue} disabled={busy}>Load full catalogue (drafts)</button>}
        <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={onFile} />
      </div>

      <p className="muted small">{products.length} products · {counts.live} live on the site · {counts.draft} drafts (a product goes live when it has a price and "Live" is ticked).</p>
      {msg && <p className="demo-banner" role="status">{msg}</p>}

      <div className="toolbar">
        <input placeholder="Search name or SKU…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select value={view} onChange={(e) => setView(e.target.value)} aria-label="Show">
          <option value="all">All</option><option value="live">Live on site</option><option value="draft">Drafts / no price</option>
          <option value="sale">On sale</option><option value="low">Low stock (≤3)</option><option value="stock">Still using stock photos</option>
        </select>
      </div>

      <div className="admin-actions">
        <button className="btn small ghost" onClick={applyDiscount}>% off all shown</button>
        <button className="btn small ghost" onClick={publishPriced}>Publish priced items shown</button>
        {pending > 0 && <button className="btn small" onClick={save} disabled={busy}>{busy ? "Saving…" : `Save changes (${pending})`}</button>}
        {pending > 0 && <button className="btn small ghost" onClick={() => setEdits({})}>Discard</button>}
      </div>

      <div className="table-wrap">
        <table className="ptable">
          <thead><tr><th></th><th>Product</th><th>Price ₹</th><th>Off %</th><th>Stock</th><th>Live</th><th>Home</th><th></th></tr></thead>
          <tbody>
            {shown.map((p) => {
              const hasVar = p.variants?.length > 0;
              const price = val(p, "price");
              return (
                <tr key={p.id} className={edits[p.id] ? "dirty" : ""}>
                  <td><Img src={p.thumb || p.images?.[0]} alt="" /></td>
                  <td>
                    <b>{p.name}</b>
                    <small>{p.sku || p.id} · {catLabel(p.category)}{p.stockPhoto ? " · stock photo" : ""}</small>
                  </td>
                  <td>{hasVar ? <small>set in Edit</small> : <input type="number" min="0" value={price ?? ""} placeholder="—" onChange={(e) => setEdit(p.id, "price", e.target.value)} aria-label="Price" />}</td>
                  <td><input type="number" min="0" max="90" value={val(p, "discountPct") || ""} placeholder="0" onChange={(e) => setEdit(p.id, "discountPct", e.target.value)} aria-label="Discount percent" /></td>
                  <td><input type="number" min="0" value={val(p, "stock") ?? ""} placeholder="∞" onChange={(e) => setEdit(p.id, "stock", e.target.value)} aria-label="Stock" /></td>
                  <td><input type="checkbox" checked={val(p, "published") !== false} onChange={(e) => setEdit(p.id, "published", e.target.checked)} aria-label="Live on site" /></td>
                  <td><input type="checkbox" checked={!!val(p, "featured")} onChange={(e) => setEdit(p.id, "featured", e.target.checked)} aria-label="Show on homepage" /></td>
                  <td className="row-actions">
                    <button className="link" onClick={() => setEditing(p)}>Edit</button>
                    <button className="link" onClick={async () => { if (window.confirm(`Delete "${p.name}"?`)) { await deleteProduct(p.id); refresh(); } }}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="muted center">Nothing matches. {products.length === 0 ? "Press “Load full catalogue (drafts)” to start." : ""}</p>}
    </>
  );
}

function ProductForm({ initial, onDone }) {
  const [p, setP] = useState({ ...initial, stock: initial.stock ?? "", variants: initial.variants || [], discountPct: initial.discountPct || "", discountEnds: initial.discountEnds || "", published: initial.published !== false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setP((prev) => ({ ...prev, [k]: v }));

  const thumbOf = async (src) => (src.startsWith("data:") ? resizeImage(await (await fetch(src)).blob(), 480, 0.72) : src.replace("w=800", "w=480"));

  const addImages = async (files) => {
    const room = 4 - (p.images?.length || 0);
    const full = await Promise.all(Array.from(files).slice(0, room).map((f) => resizeImage(f, 900, 0.78)));
    const next = [...(p.images || []), ...full];
    const thumb = await thumbOf(next[0]);
    setP((prev) => ({ ...prev, images: next, thumb, stockPhoto: false }));
  };

  const removeImage = async (i) => {
    const next = p.images.filter((_, n) => n !== i);
    const thumb = next[0] ? await thumbOf(next[0]) : "";
    setP((prev) => ({ ...prev, images: next, thumb }));
  };

  const setVariant = (i, k, v) => set("variants", p.variants.map((x, n) => (n === i ? { ...x, [k]: v } : x)));

  const submit = async (e) => {
    e.preventDefault();
    const variants = p.variants.filter((v) => v.label.trim() && Number(v.price) > 0).map((v) => ({ label: v.label.trim(), price: Number(v.price) }));
    if (!p.name.trim()) return setErr("Please add a name.");
    if (!variants.length && !(Number(p.price) > 0) && p.published) return setErr("Add a price, or untick “Live on site” to save it as a draft.");
    if (!p.images?.length) return setErr("Please add at least one photo.");
    const data = { ...p, price: variants.length ? Math.min(...variants.map((v) => v.price)) : (Number(p.price) || null), variants,
      discountPct: Number(p.discountPct) || 0, discountEnds: p.discountEnds || "" };
    if (p.stock === "" || p.stock === null) data.stock = null; else data.stock = Math.max(0, Number(p.stock));
    setBusy(true);
    setErr("");
    try {
      await saveProduct(data);
      onDone();
    } catch (error) {
      console.error(error);
      setErr("Couldn't save. The photos might be too large. Try fewer photos.");
      setBusy(false);
    }
  };

  return (
    <form className="card-box pform" onSubmit={submit}>
      <h3>{p.id ? "Edit product" : "New product"}{p.sku ? ` · ${p.sku}` : ""}</h3>
      <label><span>Name</span><input value={p.name} onChange={(e) => set("name", e.target.value)} /></label>
      <div className="two">
        <label><span>Category</span><select value={p.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
        <label><span>Price (₹){p.variants.length ? " (set by the options below)" : ""}</span><input type="number" value={p.price ?? ""} onChange={(e) => set("price", e.target.value)} disabled={p.variants.length > 0} /></label>
      </div>
      <div className="two">
        <label><span>Discount % (optional)</span><input type="number" min="0" max="90" value={p.discountPct} onChange={(e) => set("discountPct", e.target.value)} /></label>
        <label><span>Discount ends (optional)</span><input type="date" value={p.discountEnds} onChange={(e) => set("discountEnds", e.target.value)} /></label>
      </div>
      <label><span>Description</span><textarea rows={4} value={p.description} onChange={(e) => set("description", e.target.value)} /></label>
      <div className="two">
        <label><span>Collection / season (optional)</span><input value={p.collection || ""} onChange={(e) => set("collection", e.target.value)} placeholder="e.g. New Year" /></label>
        <label><span>Stock count (blank = unlimited)</span><input type="number" min="0" value={p.stock} onChange={(e) => set("stock", e.target.value)} /></label>
      </div>
      <label><span>Personalisation form</span>
        <select value={p.customType} onChange={(e) => set("customType", e.target.value)}>
          <option value="none">None (ready-made)</option><option value="letter">Custom letter questions</option>
          <option value="bouquet">Bouquet letter questions</option><option value="capsule">Time capsule letter questions</option>
        </select>
      </label>

      <div>
        <span className="lbl">Options with different prices (optional, e.g. sizes)</span>
        {p.variants.map((v, i) => (
          <div className="variant-row" key={i}>
            <input placeholder="Label, e.g. Large (15 blooms)" value={v.label} onChange={(e) => setVariant(i, "label", e.target.value)} />
            <input type="number" placeholder="₹ price" value={v.price} onChange={(e) => setVariant(i, "price", e.target.value)} />
            <button type="button" className="link" onClick={() => set("variants", p.variants.filter((_, n) => n !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn small ghost" onClick={() => set("variants", [...p.variants, { label: "", price: "" }])}>+ Add option</button>
      </div>

      <div className="checks">
        <label><input type="checkbox" checked={p.published} onChange={(e) => set("published", e.target.checked)} /> Live on site</label>
        <label><input type="checkbox" checked={p.inStock} onChange={(e) => set("inStock", e.target.checked)} /> Available to buy</label>
        <label><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Show on home page</label>
      </div>

      <div>
        <span className="lbl">Photos (up to 4, the first is the cover){p.stockPhoto ? " · currently a stock photo, replace with yours" : ""}</span>
        <div className="thumbs">
          {(p.images || []).map((src, i) => <div key={i}><Img src={src} alt="" /><button type="button" onClick={() => removeImage(i)} aria-label="Remove photo">✕</button></div>)}
          {(p.images?.length || 0) < 4 && <label className="add-photo">+<input type="file" accept="image/*" multiple hidden onChange={(e) => addImages(e.target.files)} /></label>}
        </div>
      </div>

      {err && <p className="error-box">{err}</p>}
      <div className="admin-actions">
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save product"}</button>
        <button type="button" className="btn ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}
