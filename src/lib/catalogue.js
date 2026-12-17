import data from "../data/catalogue.json";

/* The full Artiqon catalogue (from Artiqon_Master_Catalogue_v4.xlsx).
   Every product starts as a DRAFT with no price: you set price & publish in /admin. */
export const CATALOGUE = data;

const DEMO_PRICE = { "Everyday": 299, "Gifting": 899, "Premium": 2499 };

/* Demo mode only (before Firebase is connected): show Launch-1 items with made-up prices so the layout can be previewed. */
export function demoCatalogue() {
  return data.map((p) => {
    const tier = p.launchTier === "Launch 1 – Now";
    const price = /time capsule|bouquet letter|box/i.test(p.name) ? DEMO_PRICE.Gifting : p.subcategory?.includes("Pop") || p.subcategory?.includes("Sketch") ? DEMO_PRICE.Premium : DEMO_PRICE.Everyday;
    return { ...p, price: tier ? price : null, published: tier, demoPrice: tier };
  });
}
