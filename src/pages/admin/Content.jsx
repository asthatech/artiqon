import { useEffect, useState } from "react";
import { addGalleryItem, deleteGalleryItem, getGallery, getSettings, saveSettings } from "../../lib/api";
import { GALLERY_CATEGORIES, SITE_DEFAULTS } from "../../config";
import { resizeImage } from "../../lib/image";
import Img from "../../components/Img";

export default function Content() {
  const [s, setS] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    getSettings().then((x) => alive && setS(x));
    return () => { alive = false; };
  }, []);

  if (!s) return <p className="muted center">Loading…</p>;
  const set = (k, v) => { setSaved(false); setS((p) => ({ ...p, [k]: v })); };

  const pick = async (file, max, q = 0.75) => resizeImage(file, max, q);

  const setHero = async (i, file) => {
    const img = await pick(file, 800, 0.7);
    const arr = [...(s.heroImages?.length ? s.heroImages : ["", "", ""])];
    arr[i] = img;
    set("heroImages", arr);
  };
  const setTile = async (i, file) => {
    const img = await pick(file, 500, 0.7);
    const arr = [...(s.instaTiles || [])];
    arr[i] = { ...(arr[i] || {}), image: img };
    set("instaTiles", arr);
  };
  const setTileLink = (i, link) => {
    const arr = [...(s.instaTiles || [])];
    arr[i] = { ...(arr[i] || {}), link };
    set("instaTiles", arr);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const out = { ...s };
      if (out.heroImages && out.heroImages.filter(Boolean).length < 3) out.heroImages = [];
      out.instaTiles = (out.instaTiles || []).filter((t) => t?.image);
      await saveSettings(out);
      setSaved(true);
    } catch (err) {
      console.error(err);
      window.alert("Couldn't save. The photos may be too large. Try smaller ones.");
    }
    setBusy(false);
  };

  return (
    <>
      <form className="card-box pform" onSubmit={save}>
        <h3>Homepage & site content</h3>
        <label><span>Announcement bar (top of every page, leave blank to hide)</span><input value={s.announcement} onChange={(e) => set("announcement", e.target.value)} /></label>
        <label><span>Homepage headline</span><input value={s.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} /></label>
        <label><span>Homepage subtext</span><textarea rows={3} value={s.heroSub} onChange={(e) => set("heroSub", e.target.value)} /></label>

        <div>
          <span className="lbl">Homepage hero photos (upload all 3, or leave empty for defaults)</span>
          <div className="thumbs">
            {[0, 1, 2].map((i) => (
              <label key={i} className="add-photo" style={s.heroImages?.[i] ? { padding: 0 } : null}>
                {s.heroImages?.[i] ? <Img src={s.heroImages[i]} alt="" style={{ width: 90, height: 110, objectFit: "cover", borderRadius: 12 }} /> : "+"}
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && setHero(i, e.target.files[0])} />
              </label>
            ))}
            {s.heroImages?.some(Boolean) && <button type="button" className="link" onClick={() => set("heroImages", [])}>Reset</button>}
          </div>
        </div>

        <h3 style={{ marginTop: 10 }}>Promotional banner</h3>
        <div className="checks"><label><input type="checkbox" checked={!!s.promoActive} onChange={(e) => set("promoActive", e.target.checked)} /> Show banner on the homepage</label></div>
        <div className="two">
          <label><span>Title</span><input value={s.promoTitle} onChange={(e) => set("promoTitle", e.target.value)} /></label>
          <label><span>Button text</span><input value={s.promoCta} onChange={(e) => set("promoCta", e.target.value)} /></label>
        </div>
        <label><span>Text</span><input value={s.promoText} onChange={(e) => set("promoText", e.target.value)} /></label>
        <label><span>Button link (e.g. /shop?collection=Diwali)</span><input value={s.promoLink} onChange={(e) => set("promoLink", e.target.value)} /></label>

        <h3 style={{ marginTop: 10 }}>Seasonal collection on homepage</h3>
        <div className="two">
          <label><span>Collection name (must match the "Collection" on your products)</span><input value={s.seasonalTag} onChange={(e) => set("seasonalTag", e.target.value)} placeholder="e.g. Rakhi & Festive (blank = hide)" /></label>
          <label><span>Heading to show</span><input value={s.seasonalTitle} onChange={(e) => set("seasonalTitle", e.target.value)} placeholder="e.g. The Rakhi Edit" /></label>
        </div>

        <h3 style={{ marginTop: 10 }}>About you</h3>
        <div className="thumbs">
          <label className="add-photo" style={s.founderPhoto ? { padding: 0 } : null}>
            {s.founderPhoto ? <Img src={s.founderPhoto} alt="" style={{ width: 90, height: 110, objectFit: "cover", borderRadius: 12 }} /> : "+"}
            <input type="file" accept="image/*" hidden onChange={async (e) => e.target.files[0] && set("founderPhoto", await pick(e.target.files[0], 800, 0.78))} />
          </label>
          <span className="muted small" style={{ alignSelf: "center" }}>Your photo (shown on the homepage and About page)</span>
        </div>
        <label><span>Short bio</span><textarea rows={4} value={s.founderBio} onChange={(e) => set("founderBio", e.target.value)} /></label>

        <h3 style={{ marginTop: 10 }}>Instagram tiles (up to 4)</h3>
        <p className="muted small">Save a screenshot of a post, upload it, and paste the post's link so visitors land on it.</p>
        {[0, 1, 2, 3].map((i) => (
          <div className="variant-row" key={i}>
            <label className="add-photo" style={{ width: 64, height: 64, fontSize: "1.4rem", padding: 0 }}>
              {s.instaTiles?.[i]?.image ? <Img src={s.instaTiles[i].image} alt="" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 12 }} /> : "+"}
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && setTile(i, e.target.files[0])} />
            </label>
            <input placeholder="https://instagram.com/p/…" value={s.instaTiles?.[i]?.link || ""} onChange={(e) => setTileLink(i, e.target.value)} />
          </div>
        ))}

        <div className="admin-actions">
          <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
          <button type="button" className="btn ghost" onClick={() => { setS({ ...SITE_DEFAULTS }); setSaved(false); }}>Reset to defaults</button>
          {saved && <span className="muted" style={{ alignSelf: "center" }}>Saved ✓ Refresh your site to see it.</span>}
        </div>
      </form>

      <GalleryAdmin />
    </>
  );
}

function GalleryAdmin() {
  const [items, setItems] = useState(null);
  const [category, setCategory] = useState(GALLERY_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => getGallery().then(setItems).catch(() => setItems([]));
  useEffect(() => {
    let alive = true;
    getGallery().then((g) => alive && setItems(g)).catch(() => alive && setItems([]));
    return () => { alive = false; };
  }, []);

  const upload = async (files) => {
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const image = await resizeImage(file, 1000, 0.8);
        const thumb = await resizeImage(file, 500, 0.72);
        await addGalleryItem({ image, thumb, title: title.trim(), category });
      }
      setTitle("");
      await refresh();
    } catch (e) {
      console.error(e);
      window.alert("Couldn't upload. Try a smaller photo.");
    }
    setBusy(false);
  };

  return (
    <>
      <div className="card-box pform" style={{ margin: "28px auto 24px" }}>
        <h3>Portfolio gallery</h3>
        <div className="two">
          <label><span>Title (optional)</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Anniversary bouquet letter" /></label>
          <label><span>Category</span><select value={category} onChange={(e) => setCategory(e.target.value)}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <label className="btn" style={{ alignSelf: "flex-start", cursor: "pointer" }}>
          {busy ? "Uploading…" : "Choose photos"}
          <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => upload(e.target.files)} />
        </label>
      </div>
      {items === null ? <p className="muted center">Loading…</p> : items.length === 0 ? <p className="muted center">Your gallery is empty.</p> : (
        <div className="thumbs big">
          {items.map((g) => (
            <div key={g.id}>
              <Img src={g.thumb || g.image} alt="" />
              <button type="button" aria-label="Remove" onClick={async () => { if (window.confirm("Remove this photo?")) { await deleteGalleryItem(g.id); refresh(); } }}>✕</button>
              <small>{g.category}{g.title ? " · " + g.title : ""}</small>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
