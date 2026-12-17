import {
  collection, getDocs, doc, getDoc, setDoc, addDoc, deleteDoc, updateDoc, onSnapshot, query,
  orderBy, where, serverTimestamp, writeBatch,
} from "firebase/firestore";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { db, auth, isConfigured } from "../firebase";
import { SAMPLE_GALLERY, SAMPLE_REVIEWS } from "./sampleProducts";
import { CATALOGUE, demoCatalogue } from "./catalogue";
import { isSellable } from "./price";
import { vaultPlan } from "./vault";
import { BRAND, EMAILJS, SITE_DEFAULTS } from "../config";

const LS = {
  products: "aq_products", orders: "aq_orders", admin: "aq_admin", gallery: "aq_gallery", messages: "aq_messages",
  settings: "aq_settings", reviews: "aq_reviews", coupons: "aq_coupons", subs: "aq_subs", vault: "aq_vault",
};

const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const clean = (obj) => JSON.parse(JSON.stringify(obj));
const seeded = (key, seed) => {
  const stored = read(key, null);
  if (stored) return stored;
  write(key, seed);
  return seed;
};
const ts = (d) => d.createdAt?.toMillis?.() ?? Date.now();

/* ------------------------------ PRODUCTS ------------------------------ */

export async function getProducts() {
  if (!isConfigured) return seeded(LS.products, demoCatalogue());
  const snap = await getDocs(collection(db, "products"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: undefined }));
}

export async function getProduct(id) {
  if (!isConfigured) return seeded(LS.products, demoCatalogue()).find((p) => p.id === id) || null;
  const snap = await getDoc(doc(db, "products", id));
  return snap.exists() ? { id: snap.id, ...snap.data(), createdAt: undefined } : null;
}

export async function saveProduct(product) {
  const { id, ...data } = clean(product);
  if (!isConfigured) {
    const list = seeded(LS.products, demoCatalogue());
    if (id && list.some((p) => p.id === id)) write(LS.products, list.map((p) => (p.id === id ? { ...p, ...data, id } : p)));
    else write(LS.products, [{ ...data, id: id || "p-" + Date.now() }, ...list]);
    return;
  }
  if (id) await setDoc(doc(db, "products", id), data, { merge: true });
  else await addDoc(collection(db, "products"), { ...data, createdAt: serverTimestamp() });
}

export async function deleteProduct(id) {
  if (!isConfigured) return write(LS.products, seeded(LS.products, demoCatalogue()).filter((p) => p.id !== id));
  await deleteDoc(doc(db, "products", id));
}

/* Everything on the public storefront: published and priced only */
export async function getStoreProducts() {
  return (await getProducts()).filter(isSellable);
}

/* Adds the whole catalogue (as drafts) without touching products that already exist */
export async function seedCatalogue() {
  const existing = new Set((await getProducts()).map((p) => p.id));
  const fresh = CATALOGUE.filter((p) => !existing.has(p.id));
  if (!isConfigured) {
    write(LS.products, [...fresh, ...seeded(LS.products, demoCatalogue())]);
    return fresh.length;
  }
  for (let i = 0; i < fresh.length; i += 400) {
    const batch = writeBatch(db);
    fresh.slice(i, i + 400).forEach(({ id, ...data }) => batch.set(doc(db, "products", id), { ...clean(data), createdAt: serverTimestamp() }));
    await batch.commit();
  }
  return fresh.length;
}

/* Save many inline edits at once: [{ id, patch }] */
export async function bulkUpdateProducts(changes) {
  if (!changes.length) return;
  if (!isConfigured) {
    const map = Object.fromEntries(changes.map((c) => [c.id, c.patch]));
    const list = seeded(LS.products, demoCatalogue());
    const have = new Set(list.map((p) => p.id));
    const added = changes.filter((c) => !have.has(c.id)).map((c) => ({ id: c.id, ...c.patch }));
    return write(LS.products, [...added, ...list.map((p) => (map[p.id] ? { ...p, ...map[p.id] } : p))]);
  }
  for (let i = 0; i < changes.length; i += 400) {
    const batch = writeBatch(db);
    changes.slice(i, i + 400).forEach(({ id, patch }) => batch.set(doc(db, "products", id), clean(patch), { merge: true }));
    await batch.commit();
  }
}

/* CSV import (sheet "Website Upload"): upsert by SKU. Real photos you uploaded are never replaced. */
export function parseUploadRow(r) {
  const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
  return {
    id: String(r.sku || "").trim(),
    name: String(r.name || "").trim(), category: String(r.category || "").trim(), description: String(r.description || "").trim(),
    price: num(r.price), discountPct: num(r.discount_percent) || 0, stock: num(r.stock),
    published: String(r.published).toLowerCase() === "yes", featured: String(r.featured).toLowerCase() === "yes",
    customType: String(r.form || "none").trim() || "none", collection: String(r.season || "").trim(),
    images: String(r.images || "").split("|").map((x) => x.trim()).filter(Boolean),
  };
}

export async function importProducts(rows) {
  const parsed = rows.map(parseUploadRow).filter((r) => r.id && r.name);
  const existing = Object.fromEntries((await getProducts()).map((p) => [p.id, p]));
  const changes = parsed.map((r) => {
    const { images, stock, ...rest } = r;
    const old = existing[r.id];
    const patch = { ...rest, stock: stock === null ? null : stock };
    if (stock === null) delete patch.stock;
    if (images.length && (!old || old.stockPhoto !== false)) {
      patch.images = images; patch.thumb = images[0].replace("w=800", "w=480"); patch.stockPhoto = true;
    }
    if (!old) patch.inStock = true;
    return { id: r.id, patch };
  });
  await bulkUpdateProducts(changes);
  return { total: parsed.length, added: parsed.filter((r) => !existing[r.id]).length };
}

/* Stock is lowered by YOU (admin) when an order is confirmed, so customers can never edit stock.
   Only products with a numeric stock count are touched. Safe to call once per order. */
export async function applyOrderStock(order) {
  if (order.stockApplied) return false;
  for (const i of order.items) {
    try {
      if (!isConfigured) {
        const list = seeded(LS.products, demoCatalogue());
        write(LS.products, list.map((p) => (p.id === i.productId && typeof p.stock === "number" ? { ...p, stock: Math.max(0, p.stock - i.qty) } : p)));
      } else {
        const snap = await getDoc(doc(db, "products", i.productId));
        if (snap.exists() && typeof snap.data().stock === "number") {
          await updateDoc(doc(db, "products", i.productId), { stock: Math.max(0, snap.data().stock - i.qty) });
        }
      }
    } catch (e) {
      console.warn("Stock update skipped", e);
    }
  }
  await updateOrder(order.id, { stockApplied: true }, null);
  return true;
}

/* ------------------------------- ORDERS ------------------------------- */

export async function createOrder(order) {
  if (!isConfigured) {
    const saved = { ...order, id: order.orderNo, status: order.payment?.verified ? "paid" : "new", createdAt: Date.now() };
    write(LS.orders, [saved, ...read(LS.orders, [])]);
    return saved;
  }
  const status = order.payment?.verified ? "paid" : "new";
  const ref = await addDoc(collection(db, "orders"), { ...clean(order), status: "new", createdAt: serverTimestamp() });
  try {
    await setDoc(doc(db, "tracking", order.orderNo), {
      orderNo: order.orderNo, status: "new",
      firstName: order.customer.name.split(" ")[0], updatedAt: serverTimestamp(),
    });
  } catch (e) {
    console.warn("Tracking record failed", e);
  }
  notifyOwner(order);
  sendToSheet(order);
  return { ...order, id: ref.id, status, createdAt: Date.now() };
}

/* Optional: copy the order into a Google Sheet (and email you) via your Apps Script web app. Never blocks the order. */
async function sendToSheet(order) {
  const url = (BRAND.orderWebhook || "").trim();
  if (!url.startsWith("https://script.google.com/")) return;
  try {
    await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({
      orderNo: order.orderNo, createdAt: new Date().toISOString(), customer: order.customer, note: order.note || "", paymentMethod: order.paymentMethod,
      paid: !!order.payment?.verified, subtotal: order.subtotal, discount: order.discount || 0, coupon: order.coupon || "", shipping: order.shipping, total: order.total,
      items: order.items.map((i) => ({ name: i.name, variant: i.variant || "", qty: i.qty, price: i.price, custom: i.custom || null })),
    }) });
  } catch (e) {
    console.warn("Sheet copy failed", e);
  }
}

async function notifyOwner(order) {
  if ([EMAILJS.serviceId, EMAILJS.templateId, EMAILJS.publicKey].includes("PASTE_HERE")) return;
  try {
    await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS.serviceId, template_id: EMAILJS.templateId, user_id: EMAILJS.publicKey,
        template_params: {
          to_email: BRAND.email, order_no: order.orderNo, customer: order.customer.name, phone: order.customer.phone,
          address: `${order.customer.address}, ${order.customer.city}, ${order.customer.state} ${order.customer.pincode}`,
          items: order.items
            .map((i) => `${i.name}${i.variant ? " (" + i.variant + ")" : ""} x${i.qty}` +
              (i.custom ? " [" + Object.entries(i.custom).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("; ") + "]" : ""))
            .join("\n"),
          total: order.total, payment: order.paymentMethod, note: order.note || "-",
        },
      }),
    });
  } catch (e) {
    console.warn("Email alert failed", e);
  }
}

export async function getTracking(orderNo) {
  const id = orderNo.trim().toUpperCase();
  if (!isConfigured) {
    const o = read(LS.orders, []).find((x) => x.orderNo === id);
    return o ? { orderNo: o.orderNo, status: o.status, firstName: o.customer.name.split(" ")[0] } : null;
  }
  const snap = await getDoc(doc(db, "tracking", id));
  return snap.exists() ? snap.data() : null;
}

export function subscribeOrders(callback) {
  if (!isConfigured) {
    const push = () => callback(read(LS.orders, []));
    push();
    window.addEventListener("storage", push);
    const timer = setInterval(push, 3000);
    return () => {
      window.removeEventListener("storage", push);
      clearInterval(timer);
    };
  }
  const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data()) }))),
    (err) => {
      console.error(err);
      callback([], err);
    }
  );
}

export async function updateOrder(id, patch, orderNo) {
  if (!isConfigured) {
    write(LS.orders, read(LS.orders, []).map((o) => (o.id === id ? { ...o, ...patch } : o)));
    return;
  }
  await updateDoc(doc(db, "orders", id), patch);
  if (patch.status && orderNo) {
    await setDoc(doc(db, "tracking", orderNo), { status: patch.status, updatedAt: serverTimestamp() }, { merge: true });
  }
}

/* ------------------------------ SETTINGS ------------------------------ */

export async function getSettings() {
  try {
    if (!isConfigured) return { ...SITE_DEFAULTS, ...read(LS.settings, {}) };
    const snap = await getDoc(doc(db, "settings", "site"));
    return { ...SITE_DEFAULTS, ...(snap.exists() ? snap.data() : {}) };
  } catch {
    return { ...SITE_DEFAULTS };
  }
}

export async function saveSettings(patch) {
  if (!isConfigured) return write(LS.settings, { ...read(LS.settings, {}), ...clean(patch) });
  await setDoc(doc(db, "settings", "site"), clean(patch), { merge: true });
}

/* ------------------------------- REVIEWS ------------------------------- */

export async function getReviews() {
  if (!isConfigured) return seeded(LS.reviews, SAMPLE_REVIEWS).filter((r) => r.approved);
  const snap = await getDocs(query(collection(db, "reviews"), where("approved", "==", true)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data()) })).sort((a, b) => b.createdAt - a.createdAt);
}

export async function addReview(review, asAdmin = false) {
  const r = { ...review, approved: asAdmin };
  if (!isConfigured) return write(LS.reviews, [{ ...r, id: "rv-" + Date.now(), createdAt: Date.now() }, ...seeded(LS.reviews, SAMPLE_REVIEWS)]);
  await addDoc(collection(db, "reviews"), { ...clean(r), createdAt: serverTimestamp() });
}

export function subscribeAllReviews(callback) {
  if (!isConfigured) {
    callback(seeded(LS.reviews, SAMPLE_REVIEWS));
    return () => {};
  }
  return onSnapshot(query(collection(db, "reviews"), orderBy("createdAt", "desc")),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data()) }))), () => callback([]));
}

export async function updateReview(id, patch) {
  if (!isConfigured) return write(LS.reviews, seeded(LS.reviews, SAMPLE_REVIEWS).map((r) => (r.id === id ? { ...r, ...patch } : r)));
  await updateDoc(doc(db, "reviews", id), patch);
}

export async function deleteReview(id) {
  if (!isConfigured) return write(LS.reviews, seeded(LS.reviews, SAMPLE_REVIEWS).filter((r) => r.id !== id));
  await deleteDoc(doc(db, "reviews", id));
}

/* ------------------------------- COUPONS ------------------------------- */

export async function getCoupon(code) {
  const id = code.trim().toUpperCase();
  if (!id) return null;
  if (!isConfigured) return read(LS.coupons, []).find((c) => c.code === id) || null;
  const snap = await getDoc(doc(db, "coupons", id));
  return snap.exists() ? { code: id, ...snap.data() } : null;
}

export async function listCoupons() {
  if (!isConfigured) return read(LS.coupons, []);
  const snap = await getDocs(collection(db, "coupons"));
  return snap.docs.map((d) => ({ code: d.id, ...d.data() }));
}

export async function saveCoupon(c) {
  const code = c.code.trim().toUpperCase();
  const data = clean({ type: c.type, value: Number(c.value), minOrder: Number(c.minOrder) || 0, active: !!c.active, expires: c.expires || "" });
  if (!isConfigured) return write(LS.coupons, [{ code, ...data }, ...read(LS.coupons, []).filter((x) => x.code !== code)]);
  await setDoc(doc(db, "coupons", code), data);
}

export async function deleteCoupon(code) {
  if (!isConfigured) return write(LS.coupons, read(LS.coupons, []).filter((c) => c.code !== code));
  await deleteDoc(doc(db, "coupons", code));
}

/* ----------------------------- SUBSCRIBERS ----------------------------- */

export async function addSubscriber(email) {
  const id = email.trim().toLowerCase();
  if (!isConfigured) return write(LS.subs, [{ email: id, createdAt: Date.now() }, ...read(LS.subs, []).filter((s) => s.email !== id)]);
  await setDoc(doc(db, "subscribers", id), { email: id, createdAt: serverTimestamp() });
}

export async function listSubscribers() {
  if (!isConfigured) return read(LS.subs, []);
  const snap = await getDocs(collection(db, "subscribers"));
  return snap.docs.map((d) => ({ ...d.data(), createdAt: ts(d.data()) }));
}

/* ------------------------------- GALLERY ------------------------------- */

export async function getGallery() {
  if (!isConfigured) return seeded(LS.gallery, SAMPLE_GALLERY);
  const snap = await getDocs(collection(db, "gallery"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data()) })).sort((a, b) => b.createdAt - a.createdAt);
}

export async function addGalleryItem(item) {
  if (!isConfigured) return write(LS.gallery, [{ ...item, id: "g-" + Date.now(), createdAt: Date.now() }, ...seeded(LS.gallery, SAMPLE_GALLERY)]);
  await addDoc(collection(db, "gallery"), { ...clean(item), createdAt: serverTimestamp() });
}

export async function deleteGalleryItem(id) {
  if (!isConfigured) return write(LS.gallery, seeded(LS.gallery, SAMPLE_GALLERY).filter((g) => g.id !== id));
  await deleteDoc(doc(db, "gallery", id));
}

/* ------------------------------- MESSAGES ------------------------------ */

export async function sendMessage(msg) {
  if (!isConfigured) return write(LS.messages, [{ ...msg, id: "m-" + Date.now(), read: false, createdAt: Date.now() }, ...read(LS.messages, [])]);
  await addDoc(collection(db, "messages"), { ...clean(msg), read: false, createdAt: serverTimestamp() });
}

export function subscribeMessages(callback) {
  if (!isConfigured) {
    const push = () => callback(read(LS.messages, []));
    push();
    const timer = setInterval(push, 3000);
    return () => clearInterval(timer);
  }
  return onSnapshot(query(collection(db, "messages"), orderBy("createdAt", "desc")),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data()) }))), () => callback([]));
}

export async function updateMessage(id, patch) {
  if (!isConfigured) return write(LS.messages, read(LS.messages, []).map((m) => (m.id === id ? { ...m, ...patch } : m)));
  await updateDoc(doc(db, "messages", id), patch);
}

export async function deleteMessage(id) {
  if (!isConfigured) return write(LS.messages, read(LS.messages, []).filter((m) => m.id !== id));
  await deleteDoc(doc(db, "messages", id));
}

/* ------------------------------- VAULT --------------------------------- */

export async function getVault() {
  if (!isConfigured) return seeded(LS.vault, []);
  const snap = await getDocs(collection(db, "vault"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveVaultUnit(unit) {
  const { id, ...data } = clean(unit);
  if (!isConfigured) {
    const list = seeded(LS.vault, []);
    const uid = id || "VLT-" + Date.now();
    write(LS.vault, list.some((x) => x.id === uid) ? list.map((x) => (x.id === uid ? { ...x, ...data, id: uid } : x)) : [{ ...data, id: uid }, ...list]);
    return uid;
  }
  if (id) { await setDoc(doc(db, "vault", id), data, { merge: true }); return id; }
  const ref = await addDoc(collection(db, "vault"), data);
  return ref.id;
}

export async function deleteVaultUnit(id) {
  if (!isConfigured) return write(LS.vault, seeded(LS.vault, []).filter((u) => u.id !== id));
  await deleteDoc(doc(db, "vault", id));
}

/* Create empty queue slots (you upload the photos later) */
export async function seedVault(count) {
  const existing = await getVault();
  const start = existing.reduce((m, u) => Math.max(m, Number(u.order) || 0), 0);
  const fresh = Array.from({ length: count }, (_, i) => ({
    id: "VLT-" + String(start + i + 1).padStart(3, "0"), name: "", price: null, description: "", photo: "",
    realPhoto: false, status: "queued", order: start + i + 1,
  }));
  if (!isConfigured) { write(LS.vault, [...existing, ...fresh]); return fresh.length; }
  for (let i = 0; i < fresh.length; i += 400) {
    const batch = writeBatch(db);
    fresh.slice(i, i + 400).forEach(({ id, ...d }) => batch.set(doc(db, "vault", id), { ...d, createdAt: serverTimestamp() }));
    await batch.commit();
  }
  return fresh.length;
}

async function applyVaultChanges(changes) {
  if (!changes.length) return;
  if (!isConfigured) {
    const map = Object.fromEntries(changes.map((c) => [c.id, c.status]));
    return write(LS.vault, seeded(LS.vault, []).map((u) => (map[u.id] ? { ...u, status: map[u.id] } : u)));
  }
  const batch = writeBatch(db);
  changes.forEach((c) => batch.update(doc(db, "vault", c.id), { status: c.status }));
  await batch.commit();
}

export async function markVaultSold(id) {
  await applyVaultChanges(vaultPlan(await getVault(), id));
}

/* Top up live slots (e.g. after adding a photo). Admin only. */
export async function topUpVault() {
  await applyVaultChanges(vaultPlan(await getVault(), null));
}

/* Called from /admin when an order containing vault units is confirmed.
   Marks each unit sold once and moves the next ready queued unit live.
   Returns the ids that were already sold (a conflict to resolve with the customer). */
export async function applyVaultForOrder(order) {
  if (order.vaultApplied) return { applied: false, conflicts: [] };
  const conflicts = [];
  for (const i of order.items) {
    if (!String(i.productId || "").startsWith("VLT-")) continue;
    const units = await getVault();
    const unit = units.find((u) => u.id === i.productId);
    if (!unit || unit.status === "sold") { conflicts.push(i.productId); continue; }
    await applyVaultChanges(vaultPlan(units, i.productId));
  }
  await updateOrder(order.id, { vaultApplied: true }, null);
  return { applied: true, conflicts };
}

/* -------------------------------- AUTH -------------------------------- */

export async function loginAdmin(email, password) {
  if (!isConfigured) return write(LS.admin, { email: email || "demo@artiqon" });
  await signInWithEmailAndPassword(auth, email, password);
}

export async function logoutAdmin() {
  if (!isConfigured) return localStorage.removeItem(LS.admin);
  await signOut(auth);
}

export function subscribeAuth(callback) {
  if (!isConfigured) {
    callback(read(LS.admin, null));
    return () => {};
  }
  return onAuthStateChanged(auth, (u) => callback(u ? { email: u.email } : null));
}
