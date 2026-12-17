import { describe, it, expect, beforeEach } from "vitest";

const store = {};
globalThis.localStorage = {
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => { store[k] = v; },
  removeItem: (k) => { delete store[k]; },
};
globalThis.window = { addEventListener() {}, removeEventListener() {} };

const api = await import("../src/lib/api");
const { CUSTOM_FIELDS, CATEGORIES } = await import("../src/config");
const { CATALOGUE } = await import("../src/lib/catalogue");
const { discountPct, withDiscount, isSellable } = await import("../src/lib/price");

beforeEach(() => { Object.keys(store).forEach((k) => delete store[k]); });

const order = (extra = {}) => ({
  orderNo: "AQ-TEST1", customer: { name: "Riya Sharma", phone: "9876543210" },
  items: [{ productId: "sample-cr-2", name: "Crochet Sunflower Charm", price: 249, qty: 2 }],
  subtotal: 498, shipping: 80, total: 578, paymentMethod: "upi", ...extra,
});

describe("catalogue", () => {
  it("ships the full catalogue as draft products with valid categories, forms and photos", () => {
    expect(CATALOGUE.length).toBeGreaterThan(130);
    expect(new Set(CATALOGUE.map((p) => p.id)).size).toBe(CATALOGUE.length);
    for (const p of CATALOGUE) {
      expect(CATEGORIES.some((c) => c.id === p.category), p.id + " category " + p.category).toBe(true);
      if (p.customType !== "none") expect(CUSTOM_FIELDS[p.customType], p.id).toBeTruthy();
      expect(p.images[0]).toMatch(/^https:\/\/images\.pexels\.com\//);
      expect(p.price).toBeNull();
      expect(p.published).toBe(false);
    }
    expect(CATALOGUE.some((p) => p.customType === "capsule")).toBe(true);
  });
  it("storefront shows only published, priced products", async () => {
    const all = await api.getProducts();
    const store = await api.getStoreProducts();
    expect(store.length).toBeGreaterThan(0);
    expect(store.length).toBeLessThan(all.length);
    expect(store.every(isSellable)).toBe(true);
  });
  it("saves, edits and deletes products", async () => {
    await api.saveProduct({ name: "New", category: "pop-art", price: 100, description: "d", images: ["a"], thumb: "a", inStock: true });
    let list = await api.getProducts();
    const created = list.find((p) => p.name === "New");
    expect(created).toBeTruthy();
    await api.saveProduct({ ...created, price: 150 });
    expect((await api.getProduct(created.id)).price).toBe(150);
    await api.deleteProduct(created.id);
    list = await api.getProducts();
    expect(list.find((p) => p.id === created.id)).toBeUndefined();
  });
  it("bulk-edits price, stock and publish state", async () => {
    await api.bulkUpdateProducts([{ id: "RES-AK-001", patch: { price: 399, stock: 7, published: true, discountPct: 10 } }]);
    const p = await api.getProduct("RES-AK-001");
    expect([p.price, p.stock, p.published, p.discountPct]).toEqual([399, 7, true, 10]);
    expect((await api.getStoreProducts()).some((x) => x.id === "RES-AK-001")).toBe(true);
  });
  it("imports the Website Upload CSV: updates by SKU and keeps your own photos", async () => {
    await api.bulkUpdateProducts([{ id: "RES-AK-002", patch: { images: ["mine.jpg"], thumb: "mine.jpg", stockPhoto: false } }]);
    const out = await api.importProducts([
      { sku: "RES-AK-002", name: "A keychain", category: "resin-keychains", description: "d", price: "349", discount_percent: "0", stock: "", published: "Yes", featured: "No", form: "none", season: "", images: "https://images.pexels.com/x.jpeg" },
      { sku: "NEW-001", name: "Brand new", category: "pop-art", description: "d", price: "999", discount_percent: "5", stock: "3", published: "Yes", featured: "Yes", form: "none", season: "New Year", images: "https://images.pexels.com/y.jpeg" },
    ]);
    expect(out).toEqual({ total: 2, added: 1 });
    expect((await api.getProduct("RES-AK-002")).images[0]).toBe("mine.jpg");
    const n = await api.getProduct("NEW-001");
    expect([n.price, n.stock, n.discountPct, n.featured]).toEqual([999, 3, 5, true]);
  });
  it("seeds the catalogue without overwriting edited products", async () => {
    await api.bulkUpdateProducts([{ id: "RES-AK-003", patch: { price: 123 } }]);
    await api.seedCatalogue();
    expect((await api.getProduct("RES-AK-003")).price).toBe(123);
  });
});

describe("discounts", () => {
  it("applies percent discounts and respects the end date", () => {
    expect(withDiscount(1000, { discountPct: 10 })).toBe(900);
    expect(discountPct({ discountPct: 10, discountEnds: "2020-01-01" })).toBe(0);
    expect(discountPct({ discountPct: 200 })).toBe(90);
  });
});

describe("orders & tracking", () => {
  it("creates an order, tracks it, and follows status updates", async () => {
    const saved = await api.createOrder(order());
    expect(saved.status).toBe("new");
    expect((await api.getTracking("aq-test1")).firstName).toBe("Riya");
    await api.updateOrder("AQ-TEST1", { status: "making" }, "AQ-TEST1");
    expect((await api.getTracking("AQ-TEST1")).status).toBe("making");
    expect(await api.getTracking("NOPE")).toBeNull();
  });
  it("marks verified online payments as paid", async () => {
    const saved = await api.createOrder(order({ payment: { verified: true, paymentId: "pay_1" } }));
    expect(saved.status).toBe("paid");
  });
  it("admin confirming an order lowers stock once (customers never touch stock)", async () => {
    await api.saveProduct({ id: "STK-1", name: "Stock test", category: "crochet", price: 99, images: ["a"], thumb: "a", stock: 12 });
    await api.createOrder(order({ orderNo: "AQ-STK", items: [{ productId: "STK-1", name: "Stock test", price: 99, qty: 2 }] }));
    const o = (() => { let l; api.subscribeOrders((x) => { l = x; })(); return l.find((x) => x.orderNo === "AQ-STK"); })();
    expect(await api.applyOrderStock(o)).toBe(true);
    expect((await api.getProduct("STK-1")).stock).toBe(10);
    let fresh; api.subscribeOrders((x) => { fresh = x; })();
    expect(await api.applyOrderStock(fresh.find((x) => x.orderNo === "AQ-STK"))).toBe(false);
    expect((await api.getProduct("STK-1")).stock).toBe(10);
  });
});

describe("marketing", () => {
  it("coupons: save, look up case-insensitively, delete", async () => {
    await api.saveCoupon({ code: "welcome10", type: "percent", value: 10, minOrder: 500, active: true });
    expect((await api.getCoupon(" Welcome10 ")).value).toBe(10);
    await api.deleteCoupon("WELCOME10");
    expect(await api.getCoupon("WELCOME10")).toBeNull();
  });
  it("reviews stay hidden until approved", async () => {
    await api.addReview({ name: "A", rating: 5, text: "Loved it so much!" });
    expect((await api.getReviews()).some((r) => r.name === "A")).toBe(false);
    let all;
    api.subscribeAllReviews((l) => { all = l; })();
    await api.updateReview(all.find((r) => r.name === "A").id, { approved: true });
    expect((await api.getReviews()).some((r) => r.name === "A")).toBe(true);
  });
  it("de-duplicates newsletter subscribers", async () => {
    await api.addSubscriber("Test@Example.com");
    await api.addSubscriber("test@example.com");
    expect((await api.listSubscribers()).length).toBe(1);
  });
  it("custom requests and messages arrive in the inbox", async () => {
    await api.sendMessage({ kind: "custom", name: "A", contact: "9999999999", message: "Bouquet letter for my sister" });
    let list;
    api.subscribeMessages((l) => { list = l; })();
    expect(list[0].kind).toBe("custom");
  });
  it("site settings merge over defaults", async () => {
    await api.saveSettings({ announcement: "Diwali sale!" });
    const s = await api.getSettings();
    expect(s.announcement).toBe("Diwali sale!");
    expect(s.heroTitle).toBeTruthy();
  });
});

describe("bouquet vault", () => {
  it("keeps at most 20 live and promotes the next ready queued unit when one sells", async () => {
    const { vaultPlan, LIVE_SLOTS } = await import("../src/lib/vault");
    const ready = (id, order) => ({ id, order, status: "queued", photo: "p", realPhoto: true, price: 500 });
    const units = [
      ...Array.from({ length: LIVE_SLOTS }, (_, i) => ({ id: "L" + i, order: i, status: "live", photo: "p", realPhoto: true, price: 500 })),
      ready("Q1", 100), ready("Q2", 101),
    ];
    const changes = vaultPlan(units, "L3");
    expect(changes[0]).toEqual({ id: "L3", status: "sold" });
    expect(changes.slice(1)).toEqual([{ id: "Q1", status: "live" }]);
  });
  it("never promotes a unit without your real photo, price and tick", async () => {
    const { vaultPlan } = await import("../src/lib/vault");
    const units = [
      { id: "A", order: 1, status: "live", photo: "p", realPhoto: true, price: 1 },
      { id: "B", order: 2, status: "queued", photo: "", realPhoto: false, price: 1 },
      { id: "C", order: 3, status: "queued", photo: "p", realPhoto: false, price: 1 },
      { id: "D", order: 4, status: "queued", photo: "p", realPhoto: true, price: null },
    ];
    expect(vaultPlan(units, "A").filter((c) => c.status === "live")).toEqual([]);
  });
  it("end to end in demo storage: seed, mark a real unit sold, the queue rolls", async () => {
    await api.saveVaultUnit({ id: "VLT-TEST-1", name: "Test bouquet", price: 700, photo: "x", realPhoto: true, status: "live", order: 1 });
    await api.seedVault(3);
    await api.saveVaultUnit({ id: "VLT-TEST-2", name: "Ready next", price: 700, photo: "x", realPhoto: true, status: "queued", order: 0 });
    await api.markVaultSold("VLT-TEST-1");
    const units = await api.getVault();
    expect(units.find((u) => u.id === "VLT-TEST-1").status).toBe("sold");
    expect(units.find((u) => u.id === "VLT-TEST-2").status).toBe("live");
  });
  it("order confirmation marks vault units sold once; a second order is flagged as a conflict", async () => {
    await api.saveVaultUnit({ id: "VLT-ORD-1", name: "Order test", price: 900, photo: "x", realPhoto: true, status: "live", order: 1 });
    const base = { orderNo: "AQ-VLT1", customer: { name: "A B", phone: "9876543210" }, subtotal: 900, shipping: 0, total: 900, paymentMethod: "upi", items: [{ productId: "VLT-ORD-1", name: "Order test", price: 900, qty: 1 }] };
    await api.createOrder(base);
    let list; api.subscribeOrders((l) => { list = l; })();
    const o1 = list.find((x) => x.orderNo === "AQ-VLT1");
    const first = await api.applyVaultForOrder(o1);
    expect(first.conflicts).toEqual([]);
    expect((await api.getVault()).find((u) => u.id === "VLT-ORD-1").status).toBe("sold");
    let fresh; api.subscribeOrders((l) => { fresh = l; })();
    const again = await api.applyVaultForOrder(fresh.find((x) => x.orderNo === "AQ-VLT1"));
    expect(again.applied).toBe(false);
    await api.createOrder({ ...base, orderNo: "AQ-VLT2" });
    list = null; api.subscribeOrders((l) => { list = l; })();
    const o2 = list.find((x) => x.orderNo === "AQ-VLT2");
    expect((await api.applyVaultForOrder(o2)).conflicts).toEqual(["VLT-ORD-1"]);
  });
});
