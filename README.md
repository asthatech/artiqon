# Artiqon, time capsule letters, forever flowers & handmade keepsakes

**New here? Read `ADMIN-GUIDE.md` first**: it explains the admin portal, pricing, stock, discounts, the AI assistant and costs.

React + Vite + Firebase (+ optional Razorpay). You own all the code; it lives in your GitHub, Netlify and Firebase accounts.

## Run locally
```
npm install
npm run dev        # http://localhost:5173
npm test           # 22 automated tests (pricing, discounts, catalogue import, orders, tracking, reviews…)
npm run build      # production build into /dist
```
Until Firebase is connected the site runs in **demo mode** (sample products & Pexels photos; data saved only in your browser). Admin login accepts any email/password in demo mode.

## Go live, step by step
1. **src/config.js**: WhatsApp (917725968877), email (artiqon@gmail.com) and admin email are already set. Still to set: `upiId`, `siteUrl`, shipping rules. Replace `YOUR-SITE.netlify.app` in `public/robots.txt` and `public/sitemap.xml`.
2. **Firebase** (console.firebase.google.com → new project "artiqon"):
   - Authentication → Sign-in method → **Email/Password** → enable. Users tab → **Add user** (your admin email + a strong password).
   - Firestore Database → Create database.
   - Firestore → Rules → paste `firestore.rules` (change `you@example.com` to your admin email) → Publish.
   - Project settings → Your apps → Web `</>` → copy the config into **src/firebase.js**.
   - Authentication → Settings → Authorized domains → add your Netlify domain (and custom domain later).
3. **Deploy**: push to GitHub → Netlify "Import from GitHub" (build `npm run build`, publish `dist`; already set in `netlify.toml`).
4. Open `/admin`, log in, **Products → Load sample products** to start from the examples, or add your own. Replace the sample photos by editing each product.
5. **Custom domain**: Netlify → Domain management → Add domain, then follow the DNS steps. HTTPS is automatic.
6. **Backups**: Firebase console → Firestore → Import/Export (needs the pay-as-you-go plan, which keeps a free allowance), or export orders/subscribers as CSV from `/admin` regularly.

## How to make changes later
| What | Where | Goes live |
|---|---|---|
| Products, prices, photos, stock, banners, bio, gallery, discount codes, reviews | `/admin` on your live site | Instantly |
| Phone, email, UPI ID, shipping fee, FAQ answers, policy text, colours/fonts | Edit the file in VS Code (`src/config.js`, `src/pages/Policies.jsx`, `src/index.css`) | After you push to GitHub, Netlify redeploys automatically in about a minute |

Quick edit without VS Code: open the file on github.com, click the pencil icon, edit, and "Commit changes". Netlify redeploys on its own.
From VS Code: save, then in the terminal run `git add .`, `git commit -m "Update details"`, `git push`.
Netlify itself doesn't edit code. It only hosts the site (and holds your Razorpay keys under Environment variables).
Changing the code never touches your products, orders or customers. Those live in Firebase.

## Everything you can change from /admin (no code)
| Tab | What you do |
|---|---|
| Overview | Sales today / 7 days / total, 14-day revenue chart, best sellers, low-stock alerts |
| Orders | Live orders, change status (customers see it on Track order), WhatsApp the customer, search, export CSV |
| Products | Add/edit/delete, photos (auto-resized), price, **options with different prices**, **stock count**, collection/season, personalisation form |
| Site content | Announcement bar, homepage headline & photos, promo banner, seasonal collection, your photo & bio, Instagram tiles, portfolio gallery |
| Marketing | Discount codes (% or ₹, minimum order, expiry), review approvals + add reviews, newsletter subscribers (CSV) |
| Inbox | Contact messages and **custom order requests**, reply on WhatsApp/email |

## Optional services (all free to start)
- **Google Analytics**: create a GA4 property, paste the `G-XXXXXXXXXX` ID into `GA_ID` in `src/config.js`. Page views, add-to-cart, begin-checkout and purchase events are already wired. Add your site in **Search Console** and submit `/sitemap.xml`.
- **AI assistant**: add a free `GEMINI_API_KEY` in Netlify environment variables (optional `GEMINI_MODEL`). Without it the chat uses a built-in FAQ bot.
- **Razorpay (online payments)**: create a Razorpay account → API keys. Put the public `rzp_…` key id in `RAZORPAY.keyId` (`src/config.js`). In Netlify → Site settings → Environment variables add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Test with Razorpay *test* keys first. The checkout then shows "Pay online now" automatically.
- **Email alert per order**: emailjs.com → service + template using `{{order_no}} {{customer}} {{phone}} {{address}} {{items}} {{total}} {{payment}} {{note}}` (To = `{{to_email}}`) → paste IDs into `EMAILJS` in `src/config.js`.

## Images
The sample photos are free stock photos from Pexels, linked directly. Replace them by uploading your own in `/admin` (Products, Site content). Until then a soft placeholder shows if any link ever breaks.

## Known limits (be aware)
- **Prices/discounts are calculated in the browser.** You confirm every order manually, so check the total before you start making. With Razorpay, the payment *amount* is also set by the browser; the order page links each payment to your Razorpay dashboard so you can confirm the amount received matches.
- **Instagram:** tiles you upload yourself, not a live feed (Instagram's API requires a business app review).
- **Abandoned-cart emails** and **customer accounts** aren't included (guest checkout is deliberate: faster for Instagram visitors).
- Images uploaded in `/admin` are stored inside Firestore (resized small). Fine for a few hundred products; move to a CDN/Cloudinary if you grow far beyond that.

See `TESTING.md` for the pre-launch checklist.
