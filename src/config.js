/* =========================================================
   ARTIQON – SITE SETTINGS  (edit the values marked TODO)
========================================================= */

export const BRAND = {
  name: "Artiqon",
  tagline: "Handmade with love, made for your people",
  founder: "Astha Bansal",

  // TODO: your WhatsApp number with country code, digits only (e.g. 919876543210)
  whatsapp: "917597900702",

  // TODO: your UPI ID (e.g. astha@okhdfcbank)
  upiId: "asthahere@ptyes",
  // Optional: Google Apps Script web-app URL that copies every order into a Google Sheet and emails you (see google-apps-script/orders-to-sheet.gs)
  orderWebhook: "",

  instagram: "artiqon.in",

  // TODO: your public contact email
  email: "artiqon@gmail.com",

  // TODO: your live website address (no trailing slash), used for link previews
  siteUrl: "https://harmonious-bunny-165bb5.netlify.app",

  hours: "Mon–Sat, 10am – 7pm IST",
  makingDays: "3–5 working days",
  deliveryDays: "3–7 working days",

  // Shipping: free above this cart value, otherwise flat fee
  freeShippingAbove: 999,
  shippingFlat: 80,

  // TODO: the email(s) you will log into /admin with.
  // (Real protection is in firestore.rules – keep both in sync.)
  adminEmails: ["artiqon@gmail.com"],
};

import { px, STOCK } from "./lib/stock";

/* home: true = shown as a tile on the homepage (first two are the large ones) */
export const CATEGORIES = [
  { id: "time-capsule", image: px(STOCK.letter[2], 800), label: "Time Capsule Letters", blurb: "Written now, opened later", home: true },
  { id: "pipe-cleaner-flowers", image: px(STOCK.crochet[0], 800), label: "Forever Flowers", blurb: "Handmade blooms that never wilt", home: true },
  { id: "custom-letters", image: px(STOCK.letter[0], 700), label: "Custom Letters", blurb: "Written for one person only", home: true },
  { id: "bouquet-letters", image: px(STOCK.bouquetLetter[0], 700), label: "Bouquet Letters", blurb: "A bouquet that opens into a letter", home: true },
  { id: "resin-keychains", image: px(STOCK.resin[0], 700), label: "Resin Keychains", blurb: "Tiny keepsakes you carry", home: true },
  { id: "gift-boxes", image: px(STOCK.bouquetLetter[1], 700), label: "Gift Boxes", blurb: "Curated for every occasion", home: true },
  { id: "satin-bouquets", image: px(STOCK.bouquet[0], 700), label: "Satin Bouquets", blurb: "Blooms that never fade" },
  { id: "flower-pots", image: px(STOCK.crochet[1], 700), label: "Flower Pots", blurb: "A garden for your desk" },
  { id: "hair-accessories", image: px(STOCK.bouquet[2], 700), label: "Scrunchies & Bows", blurb: "Satin accessories" },
  { id: "resin-jewellery", image: px(STOCK.resin[2], 700), label: "Resin Jewellery", blurb: "Pendants, earrings, rings" },
  { id: "resin-decor", image: px(STOCK.resin[1], 700), label: "Resin Décor & Pooja", blurb: "Trays, coasters, thalis" },
  { id: "wedding-gifts", image: px(STOCK.resin[3], 700), label: "Wedding Keepsakes", blurb: "Preserved and personalised" },
  { id: "crochet", image: px(STOCK.crochet[2], 700), label: "Crochet", blurb: "Stitched slowly, loved fast" },
  { id: "little-things", image: px(STOCK.crochet[3], 700), label: "Little Things", blurb: "Charms, bookmarks, magnets" },
  { id: "pop-art", image: px(STOCK.popArt[0], 700), label: "Pop Art", blurb: "Bold, bright, framed" },
  { id: "sketches", image: px(STOCK.sketch[0], 700), label: "Sketches", blurb: "Portraits & pencil stories" },
];

/* Extra questions asked for personalised products */
export const CUSTOM_FIELDS = {
  letter: [
    { name: "recipient", label: "Who is this for?", type: "text", required: true, placeholder: "e.g. My best friend Tina" },
    { name: "occasion", label: "Occasion", type: "select", required: true, options: ["Birthday", "Anniversary", "Friendship", "Apology / Sorry", "Thank you", "Just because", "Other"] },
    { name: "message", label: "What should the letter say?", type: "textarea", required: true, placeholder: "Write it yourself, or tell me your story and I'll put it into words" },
    { name: "style", label: "Paper & vibe", type: "select", options: ["Vintage / tea-stained", "Pastel & floral", "Minimal & clean", "Surprise me"] },
    { name: "deadline", label: "Needed by (optional)", type: "date" },
  ],
  bouquet: [
    { name: "recipient", label: "Who is this for?", type: "text", required: true, placeholder: "e.g. My sister Riya" },
    { name: "occasion", label: "Occasion", type: "select", required: true, options: ["Birthday", "Anniversary", "Friendship", "Apology / Sorry", "Thank you", "Graduation", "Just because", "Other"] },
    { name: "message", label: "Message inside the bouquet letter", type: "textarea", required: true, placeholder: "Your words, or tell me the story" },
    { name: "colours", label: "Colour palette", type: "select", options: ["Soft pinks", "Red & romantic", "Pastel mix", "Sunny yellow", "Blue & white", "Custom (tell me in the order note)"] },
    { name: "size", label: "Bouquet size", type: "select", options: ["Small (5 blooms)", "Medium (9 blooms)", "Large (15 blooms)"] },
    { name: "deadline", label: "Needed by (optional)", type: "date" },
  ],
  capsule: [
    { name: "recipient", label: "Who is it for?", type: "text", required: true, placeholder: "e.g. My brother Aarav, my mum, myself" },
    { name: "age", label: "Their age group", type: "select", required: true, options: ["Child (under 12)", "Teen", "Young adult", "Adult", "Senior"] },
    { name: "openOn", label: "When should it be opened?", type: "select", required: true, options: ["In 1 year (next New Year)", "On their next birthday", "On our anniversary", "In 3 years", "In 5 years", "A date I'll tell you"] },
    { name: "openDate", label: "Exact date, if you have one", type: "date" },
    { name: "memories", label: "Key memories & moments to include", type: "textarea", required: true, placeholder: "5–10 points is perfect: inside jokes, trips, struggles you got through, things you're proud of, things you want them to remember. I'll turn them into words." },
    { name: "format", label: "Letter, poem or both?", type: "select", options: ["Letter", "Poem", "Both"] },
    { name: "tone", label: "Tone", type: "select", options: ["Heartfelt", "Funny & warm", "Poetic", "Motivating", "Simple & short"] },
    { name: "signoff", label: "How should it be signed?", type: "text", placeholder: "e.g. Your sister, Riya" },
  ],
};

/* time-capsule form is added to CUSTOM_FIELDS below the object */
export const ORDER_STATUSES = [
  { id: "new", label: "New", tone: "lilac" },
  { id: "confirmed", label: "Confirmed", tone: "butter" },
  { id: "paid", label: "Paid", tone: "sage" },
  { id: "making", label: "Being made", tone: "blush" },
  { id: "shipped", label: "Shipped", tone: "sky" },
  { id: "delivered", label: "Delivered", tone: "sage" },
  { id: "cancelled", label: "Cancelled", tone: "grey" },
];

/* TODO: replace these sample reviews with real ones from your customers */
export const REVIEWS = [
  { name: "Customer name", text: "Add a real review from a happy customer here.", tag: "Custom letter" },
  { name: "Customer name", text: "Ask customers on Instagram for a screenshot of their kind words.", tag: "Satin bouquet" },
  { name: "Customer name", text: "Real reviews are what turn visitors into buyers.", tag: "Resin keychain" },
];

/* Optional: get an EMAIL for every new order (free at emailjs.com).
   Leave as PASTE_HERE to skip. Template variables used:
   order_no, customer, phone, address, items, total, payment, note, to_email */
export const EMAILJS = {
  serviceId: "PASTE_HERE",
  templateId: "PASTE_HERE",
  publicKey: "PASTE_HERE",
};

export const GALLERY_CATEGORIES = ["Letters", "Bouquets", "Pop Art", "Sketches", "Crochet", "Resin", "Other"];

/* Google Analytics 4: paste your Measurement ID (looks like G-XXXXXXXXXX). Leave blank to disable. */
export const GA_ID = "";

/* Razorpay online payments (optional). Paste your PUBLIC key id (rzp_test_… / rzp_live_…).
   The secret key goes in Netlify environment variables, never here. See README. */
export const RAZORPAY = { keyId: "" };

/* Defaults for everything editable from Admin → Site content */
export const SITE_DEFAULTS = {
  announcement: "New Year 2027: write a letter now, open it next New Year. Free shipping above ₹999.",
  heroTitle: "Some things are too precious for a text message.",
  heroSub: "Artiqon makes handwritten letters, poems and forever flowers by hand, for the person who matters. Share your memories and I'll write them down to keep, or to open a year from now.",
  heroImages: [],
  promoActive: true,
  promoTitle: "Begin the year with a letter",
  promoText: "Time capsule letters for every age: friends, family, partners, children and your future self. Order any time in January. It's meant to be opened next year.",
  promoLink: "/shop?cat=time-capsule",
  promoCta: "Write a time capsule letter",
  seasonalTag: "New Year",
  seasonalTitle: "The New Year collection",
  founderPhoto: "",
  founderBio:
    "I'm an artist who believes handmade gifts carry emotions that nothing store-bought ever can. Artiqon began with sketches and paints, and grew into letters, bouquets and keepsakes that help people say the things that are hardest to say.",
  instaTiles: [],
  whatsapp: "",
  email: "",
  instagram: "",
  upiId: "",
  freeShippingAbove: "",
  shippingFlat: "",
  orderWebhook: "",
};

export const FAQS = [
  ["What is a time capsule letter?", "It's a letter (or poem) written today and sealed to be opened later: next New Year, a birthday, an anniversary or a date you choose. You share the key memories; I write it by hand. It's for every age and every gender: a friend, a parent, a partner, a child, or your future self."],
  ["What do I need to send for a time capsule letter?", "Just the key points: 5–10 memories, moments, inside jokes or things you're proud of, plus who it's for and when it should be opened. I turn them into the letter or poem."],
  ["Will the flowers wilt?", "No. Satin, pipe-cleaner and crochet flowers are handmade to last, so they keep, like the memories."],
  ["How long does a custom letter take?", "Usually 3–5 working days to make, plus delivery. Need it sooner? Add the date in the order form and I'll tell you honestly if it's possible."],
  ["Can I tell you the story and you write it?", "Yes! Share a few lines or memories and I'll turn them into a letter in your voice."],
  ["How do I pay?", "Pay online (UPI, cards, netbanking) if enabled, or place the order and pay by UPI. For made-to-order pieces I start once payment is confirmed."],
  ["Do you deliver across India?", "Yes, pan-India. Free shipping on orders above ₹999."],
  ["Can I cancel or change my order?", "Yes, before I start making it. Once work has begun on a custom piece it can't be cancelled. Message me on WhatsApp as soon as you can."],
  ["What if my gift arrives damaged?", "Message me within 48 hours of delivery with an unboxing video or photos. I'll repair, remake or refund it."],
  ["Can I order in bulk, for weddings or events?", "Absolutely. Use the custom order form and tell me the quantity, date and budget."],
  ["How do I track my order?", "Use the Track order page with your order number, or I'll update you on WhatsApp."],
  ["Do you take reference photos for portraits?", "Yes. Place your order, then send the photo on WhatsApp. I'll confirm the details before starting."],
];
