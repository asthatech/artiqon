/* Bouquet Vault: one-of-a-kind pieces. Each unit is sold once.
   Only 20 units are LIVE at a time; the rest wait in the queue and move up automatically when one sells. */

export const LIVE_SLOTS = 20;
export const SOLD_SHOWN = 8;

/* A unit can go live only when it has YOUR real photo, a price and the "real photo" tick */
export const isReady = (u) => !!u.photo && u.realPhoto === true && Number(u.price) > 0;

const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0);

/* Changes needed after `soldId` sells (or after a plain top-up when soldId is null) */
export function vaultPlan(units, soldId = null) {
  const after = units.map((u) => (u.id === soldId ? { ...u, status: "sold" } : u));
  const changes = soldId ? [{ id: soldId, status: "sold" }] : [];
  const live = after.filter((u) => u.status === "live").length;
  const need = Math.max(0, LIVE_SLOTS - live);
  const promote = after.filter((u) => u.status === "queued" && isReady(u)).sort(byOrder).slice(0, need);
  promote.forEach((u) => changes.push({ id: u.id, status: "live" }));
  return changes;
}

/* Fisher–Yates shuffle: a fresh random order every visit */
export function shuffle(list, rand = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const liveUnits = (units) => units.filter((u) => u.status === "live" && isReady(u));
export const recentlySold = (units) => units.filter((u) => u.status === "sold").sort(byOrder).reverse().slice(0, SOLD_SHOWN);
