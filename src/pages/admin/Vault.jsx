import { useEffect, useState } from "react";
import { deleteVaultUnit, getVault, markVaultSold, saveVaultUnit, seedVault, topUpVault } from "../../lib/api";
import { isReady, LIVE_SLOTS } from "../../lib/vault";
import { inr } from "../../lib/format";
import { resizeImage } from "../../lib/image";
import Img from "../../components/Img";

const STATUS = ["queued", "live", "sold"];

export default function VaultAdmin() {
  const [units, setUnits] = useState(null);
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [seedN, setSeedN] = useState(50);

  const refresh = () => getVault().then((u) => setUnits(u.sort((a, b) => (a.order || 0) - (b.order || 0)))).catch(() => setUnits([]));
  useEffect(() => {
    let alive = true;
    getVault().then((u) => alive && setUnits(u.sort((a, b) => (a.order || 0) - (b.order || 0)))).catch(() => alive && setUnits([]));
    return () => { alive = false; };
  }, []);

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(""), 6000); };
  const run = async (fn, ok) => {
    setBusy(true);
    try { await fn(); await topUpVault(); await refresh(); flash(ok); }
    catch (e) { console.error(e); flash("Something went wrong. Check your admin login."); }
    setBusy(false);
  };

  if (units === null) return <p className="muted center">Loading the vault…</p>;

  const live = units.filter((u) => u.status === "live").length;
  const ready = units.filter(isReady).length;
  const needs = units.filter((u) => u.status === "queued" && !isReady(u)).length;

  return (
    <>
      <div className="card-box pform" style={{ marginBottom: 20 }}>
        <h3>Bouquet Vault</h3>
        <p className="muted small">Each unit is one bouquet you've actually made. Upload your real photo, set the price, tick "real photo", and it can go live. Up to {LIVE_SLOTS} units show at once; the rest wait in the queue (lowest number first) and roll in when one sells.</p>
        <div className="stats">
          <div><small>Live now</small><b>{live}</b></div>
          <div><small>Ready to go live</small><b>{ready}</b></div>
          <div><small>Queued, need photo or price</small><b>{needs}</b></div>
          <div><small>Sold</small><b>{units.filter((u) => u.status === "sold").length}</b></div>
        </div>
        {live === 0 && <p className="demo-banner">The vault stays hidden on the website until at least one unit is live, so customers never see an empty or fake bouquet.</p>}
        <div className="admin-actions">
          <button className="btn" onClick={() => setEdit({ name: "", price: "", description: "", photo: "", realPhoto: false, status: "queued", order: (units[units.length - 1]?.order || 0) + 1 })}>+ Add a bouquet</button>
          <input type="number" min="1" max="200" value={seedN} onChange={(e) => setSeedN(e.target.value)} style={{ width: 90 }} aria-label="How many empty slots" />
          <button className="btn ghost" disabled={busy} onClick={() => run(() => seedVault(Math.max(1, Math.min(200, Number(seedN) || 50))), "Empty queue slots added. Upload photos to fill them.")}>Add empty queue slots</button>
          <button className="btn ghost" disabled={busy} onClick={() => run(async () => {}, "Vault topped up.")}>Refill live slots</button>
        </div>
        {msg && <p className="demo-banner" role="status">{msg}</p>}
      </div>

      {edit && <UnitForm unit={edit} onDone={() => { setEdit(null); refresh(); }} />}

      <div className="table-wrap">
        <table className="ptable">
          <thead><tr><th></th><th>#</th><th>Bouquet</th><th>Price ₹</th><th>Status</th><th>Real photo</th><th></th></tr></thead>
          <tbody>
            {units.map((u) => (
              <tr key={u.id}>
                <td>{u.photo ? <Img src={u.photo} alt="" /> : <span className="muted small">no photo</span>}</td>
                <td>{u.order}</td>
                <td><b>{u.name || "—"}</b><small>{u.id}</small></td>
                <td>{u.price ? inr(u.price) : <span className="muted small">no price</span>}</td>
                <td>
                  <select value={u.status} aria-label="Status" onChange={(e) => run(() => (e.target.value === "sold" ? markVaultSold(u.id) : saveVaultUnit({ ...u, status: e.target.value })), "Updated.")}>
                    {STATUS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>{u.realPhoto ? "Yes" : <span className="muted small">No</span>}</td>
                <td className="row-actions">
                  <button className="link" onClick={() => setEdit(u)}>Edit</button>
                  <button className="link" onClick={() => window.confirm("Delete this bouquet?") && run(() => deleteVaultUnit(u.id), "Deleted.")}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {units.length === 0 && <p className="muted center">No bouquets yet. Add your first one, or add empty queue slots to start.</p>}
    </>
  );
}

function UnitForm({ unit, onDone }) {
  const [u, setU] = useState({ ...unit, price: unit.price ?? "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setU((p) => ({ ...p, [k]: v }));

  const photo = async (file) => set("photo", await resizeImage(file, 900, 0.8));

  const submit = async (e) => {
    e.preventDefault();
    if (u.realPhoto && (!u.photo || !(Number(u.price) > 0))) return setErr("To mark a bouquet as real, it needs a photo and a price.");
    setBusy(true);
    try {
      await saveVaultUnit({ ...u, price: Number(u.price) || null, order: Number(u.order) || 0 });
      await topUpVault();
      onDone();
    } catch (error) {
      console.error(error);
      setErr("Couldn't save. The photo may be too large.");
      setBusy(false);
    }
  };

  return (
    <form className="card-box pform" onSubmit={submit} style={{ marginBottom: 20 }}>
      <h3>{u.id ? `Edit ${u.id}` : "New bouquet"}</h3>
      <div className="two">
        <label><span>Name</span><input value={u.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Blush satin rose, no. 14" /></label>
        <label><span>Price (₹)</span><input type="number" min="0" value={u.price} onChange={(e) => set("price", e.target.value)} /></label>
      </div>
      <label><span>Description</span><textarea rows={3} value={u.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
      <div className="two">
        <label><span>Queue position (lowest goes live first)</span><input type="number" min="1" value={u.order} onChange={(e) => set("order", e.target.value)} /></label>
        <label><span>Status</span>
          <select value={u.status} onChange={(e) => set("status", e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
      </div>
      <div>
        <span className="lbl">Photo of this exact bouquet</span>
        <div className="thumbs">
          {u.photo && <div><Img src={u.photo} alt="" /></div>}
          <label className="add-photo">+<input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && photo(e.target.files[0])} /></label>
        </div>
      </div>
      <label className="checks"><span></span><span style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={!!u.realPhoto} onChange={(e) => set("realPhoto", e.target.checked)} /> This is a photo of the real bouquet I made</span></label>
      {err && <p className="error-box">{err}</p>}
      <div className="admin-actions">
        <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save bouquet"}</button>
        <button type="button" className="btn ghost" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}
