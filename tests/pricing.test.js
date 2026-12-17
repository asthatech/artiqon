import { describe, it, expect } from "vitest";
import { applyCoupon, shippingFor } from "../src/lib/pricing";
import { BRAND } from "../src/config";

describe("shipping", () => {
  it("is free above the threshold and flat below", () => {
    expect(shippingFor(BRAND.freeShippingAbove)).toBe(0);
    expect(shippingFor(BRAND.freeShippingAbove - 1)).toBe(BRAND.shippingFlat);
  });
  it("is free for an empty cart", () => expect(shippingFor(0, false)).toBe(0));
});

describe("coupons", () => {
  const pct = { code: "WELCOME10", type: "percent", value: 10, minOrder: 500, active: true };
  it("applies percent discounts", () => expect(applyCoupon(pct, 1000).discount).toBe(100));
  it("applies flat discounts but never more than the subtotal", () => {
    expect(applyCoupon({ ...pct, type: "flat", value: 200 }, 1000).discount).toBe(200);
    expect(applyCoupon({ ...pct, type: "flat", value: 5000, minOrder: 0 }, 300).discount).toBe(300);
  });
  it("enforces the minimum order", () => expect(applyCoupon(pct, 400).ok).toBe(false));
  it("rejects paused, missing and expired codes", () => {
    expect(applyCoupon({ ...pct, active: false }, 1000).ok).toBe(false);
    expect(applyCoupon(null, 1000).ok).toBe(false);
    expect(applyCoupon({ ...pct, expires: "2020-01-01" }, 1000).ok).toBe(false);
  });
  it("accepts a code on its expiry day", () => {
    const today = new Date("2030-05-10T10:00:00");
    expect(applyCoupon({ ...pct, expires: "2030-05-10" }, 1000, today).ok).toBe(true);
  });
});
