# Pre-launch test checklist

Automated: `npm test` (18 tests) and `npm run lint` must pass. Then test by hand on a **real phone** and a laptop, in Chrome and Safari, with Firebase connected.

## Customer journey
- [ ] Home loads fast; hero, categories, featured, reviews, Instagram tiles, FAQ, newsletter all show
- [ ] Menu works on phone (☰), cart drawer opens/closes, wishlist ♡ saves and appears on /wishlist
- [ ] Shop: category chips, collection chips, search, price filter, sort, "in stock only"
- [ ] Product: gallery, variants change the price, stock "only X left", WhatsApp enquiry opens with the right text
- [ ] Custom letter & bouquet letter: required fields block adding to bag until filled
- [ ] Cart: quantity +/−, remove, free-shipping nudge, quantity capped at stock
- [ ] Checkout validation: bad phone/pincode/email show errors; honeypot field is invisible
- [ ] Discount code: valid code applies, invalid/expired/below-minimum shows a message, Remove works
- [ ] Place order with UPI → success page shows UPI ID, "Open my UPI app", WhatsApp message prefilled
- [ ] Place order with Razorpay **test** key → pay with a test card/UPI → order saved as Paid; cancel the popup → no order created
- [ ] Track order page shows the right status; unknown number shows a friendly error
- [ ] Contact form, Custom order request, Review submission, Newsletter signup all confirm success

## Admin (/admin)
- [ ] Wrong password is rejected; a non-admin email sees "Not authorised"
- [ ] New order appears live; change status → customer's Track page updates; WhatsApp button works; CSV export opens
- [ ] Add a product with 2 photos, an option price and a stock count → appears on the shop; edit; delete
- [ ] Stock count drops after an order; sold-out badge appears at 0
- [ ] Create a discount code; pause it; delete it
- [ ] Approve a customer review → shows on /reviews; unpublish hides it
- [ ] Change the announcement bar, hero headline, promo banner, seasonal collection → visible after refresh
- [ ] Upload gallery photos → visible on /gallery with the lightbox

## Quality
- [ ] No red errors in the browser console on any page
- [ ] Lighthouse (Chrome DevTools) mobile: Performance, Accessibility, SEO all green; fix anything below ~90
- [ ] Keyboard only: Tab reaches everything, focus ring visible, "Skip to content" works
- [ ] Share the homepage link on WhatsApp/Instagram: preview image and title appear
- [ ] Google Analytics Realtime shows your visit; Search Console accepts the sitemap
- [ ] All pages work at 360px, 768px and 1280px wide
- [ ] Policies (shipping, returns, privacy, terms) read correctly for how you actually run the business
