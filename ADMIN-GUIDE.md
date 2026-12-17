# Artiqon seller guide (your "Seller Central")

Your admin portal is **yourwebsite.com/admin**. You log in with the admin email (artiqon@gmail.com) and the password you created in Firebase.
Everything you change there is saved in Firebase and appears on the live site right away. **You never edit code to change products, prices, stock, discounts or content.**

## How the pieces fit (and why editing can't break the site)
| Part | What it is | Who touches it |
|---|---|---|
| Website (Netlify) | The pages and design | Only changes when code is redeployed |
| Database (Firebase) | Products, prices, stock, orders, reviews, settings | You, from /admin |
| Admin portal (/admin) | A private screen on the same site that edits the database | You |
| AI assistant (Netlify function) | Answers customer questions | Runs by itself |

Editing a price in /admin changes data only. The website code isn't touched, so it can't "ruin" it.

## Daily routine (about 10 minutes)
1. **Orders** → check new orders → open one → read the customer's memories/details → set status (Confirmed → Paid → Being made → Shipped → Delivered). Customers see the status on the Track order page.
2. **Inbox** → reply to messages and custom-order requests (one tap opens WhatsApp).
3. **Marketing → Reviews** → approve new reviews.
4. **Overview** → glance at sales, best sellers and low stock.

## Listings: price, stock, discount, live/draft
**Products** tab is a spreadsheet-style table:
- **Price ₹**: type the price. **Off %**: type a discount (shows a strikethrough price and "10% off" badge). **Stock**: a number (blank = unlimited). **Live**: tick to show on the site. **Home**: tick to feature on the homepage.
- Change as many rows as you like, then press **Save changes**. Yellow rows are unsaved.
- **% off all shown**: filter first (e.g. category = Resin Keychains), then apply one discount to all of them. **Publish priced items shown**: makes every priced draft live.
- Filters: Live / Drafts / On sale / Low stock / Still using stock photos.
- **Edit** opens the full form: photos, description, size options with different prices, discount end date, personalisation form.
- A product appears on the site only when it has a **price** and **Live** is ticked. Stock count drops automatically when someone orders.

### First-time setup of the full catalogue (144 products)
1. Products → **Load full catalogue (drafts)**. All 144 products appear as drafts with stock photos.
2. Set prices (table, or fill them in the Excel workbook and import).
3. Tick Live for what's ready. Replace stock photos with yours as you photograph (Edit → photos).

### Or manage everything in Excel
In `Artiqon_Master_Catalogue_v4.xlsx` fill Selling price, Stock on hand, Discount % and set Production status to **Ready to list**. Open the **Website Upload** sheet → File → Save As → CSV. In /admin → Products → **Import CSV**. Re-import any time. Your own uploaded photos are never overwritten.

## Orders into Google Sheets (free, optional)
Every new order can also land in a Google Sheet (download as Excel any time) and email you.
1. Create a Google Sheet. Extensions → Apps Script → paste `google-apps-script/orders-to-sheet.gs` → Save.
2. Deploy → New deployment → Web app → Execute as **Me**, access **Anyone** → Deploy → allow access.
3. Copy the web-app URL → /admin → **Settings** → "Google Sheet link" → Save.
The sheet is a copy for your records. Keep changing order status in /admin (the sheet doesn't sync back).

## How stock works
Customers can't change stock. When you set an order to **Confirmed / Paid / Being made…** in Orders, the stock of its items drops automatically (once per order, only for products where you set a stock count).

## Bouquet Vault (one-of-one bouquets)
Admin → **Vault** tab.
1. **Add a bouquet**: name, price, description, queue position, and one photo of the real bouquet. Tick **"This is a photo of the real bouquet I made"**. Only ticked, priced, photographed units can go live.
2. Up to **20 bouquets** show at once on /vault. The rest wait in the queue, lowest number first.
3. When an order containing a vault bouquet is set to **Confirmed**, that bouquet is marked sold, and the next ready queued bouquet goes live automatically.
4. If two customers order the same bouquet, the second order triggers a warning. Contact that customer on WhatsApp.
5. The vault stays hidden on the website until at least one bouquet is live. We never show stock photos of bouquets you don't have.
The order of live bouquets is shuffled each visit so the page feels fresh. Every item shown is real.

## Offers & discount codes
- **Sale price**: Off % on a product (optionally an end date in Edit).
- **Sitewide / category sale**: filter, then "% off all shown".
- **Codes**: Marketing → Discount codes (e.g. NEWYEAR10: 10% off over ₹500, with an expiry date). Customers type it at checkout.
- **Free shipping threshold & shipping fee**: Settings tab.
- **Banner**: Site content → announcement bar and promo banner (e.g. a New Year banner).

## Content
Site content tab: homepage headline, hero photos, promo banner, seasonal collection, your photo and bio, Instagram tiles, portfolio gallery.
Settings tab: WhatsApp number, email, Instagram handle, UPI ID, shipping.

## The AI assistant
A small "Ask us" button on every page.
- **Without any setup** it answers common questions from your FAQs and policies (free, instant).
- **With a free Google Gemini key** it answers in natural language using your live product list. Setup: aistudio.google.com → Get API key → Netlify → Site configuration → Environment variables → add `GEMINI_API_KEY` → redeploy.
- It never takes orders or payments. When it's unsure, or for orders/custom quotes, it sends the customer to you on WhatsApp.
- Google's free tier may use prompts to improve its products, so the chat tells customers not to share phone numbers, addresses or payment details.

## Costs
| Item | Cost |
|---|---|
| Firebase (database + login) | Free Spark plan (generous daily limits). Check usage in the Firebase console |
| Netlify (hosting + chat function) | Free plan has a monthly credit allowance; if a launch goes viral the site could pause until the next month. Watch Netlify → Usage and upgrade if needed |
| Gemini AI | Free tier with rate limits; paid only if you enable billing |
| Domain (optional) | About ₹600–1,300 a year |
| Razorpay (optional, later) | No setup fee; a percentage per payment |
| Google Analytics / Search Console | Free |
(Limits change, so verify current numbers on each provider's pricing page.)

## Before you launch (20 December) checklist
- [ ] Firebase connected (src/firebase.js), rules published, admin user created, authorized domain added
- [ ] Load full catalogue, set prices, publish what's ready, add your photos
- [ ] Settings: WhatsApp (917597900702), UPI ID (asthahere@ptyes), shipping. NOTE: if you ever saved Settings in /admin earlier, re-check the number there, because /admin Settings override the code
- [ ] Test an order end to end on your phone (TESTING.md)
- [ ] Optional: GEMINI_API_KEY, Google Analytics ID, Razorpay
