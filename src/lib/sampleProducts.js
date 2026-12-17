import { pics } from "./stock";

const mk = (id, name, category, price, description, images, extra = {}) => ({
  id, name, category, price, description,
  images,
  thumb: images[0].replace("w=800", "w=480"),
  customType: "none", inStock: true, featured: false, ...extra,
});

export const SAMPLE_PRODUCTS = [
  mk("sample-letter-1", "Handwritten Custom Letter", "custom-letters", 499,
    "A letter written just for them, on aged, tea-stained paper, sealed with wax and ready to gift. Tell me the story and I'll turn it into words.",
    pics("letter", 3, 0), { customType: "letter", featured: true, collection: "Everyday" }),
  mk("sample-letter-2", "Letter + Keepsake Box", "custom-letters", 899,
    "Your custom letter tucked into a handmade keepsake box with dried flowers and a tiny charm.",
    pics("letter", 3, 2), { customType: "letter", collection: "Everyday" }),
  mk("sample-bl-1", "Bouquet Letter – Classic", "bouquet-letters", 999,
    "A satin bouquet where every petal hides a line of your message. Unfold it and it becomes a letter.",
    pics("bouquetLetter", 3, 0), {
      customType: "bouquet", featured: true, collection: "Everyday",
      variants: [{ label: "Small (5 blooms)", price: 999 }, { label: "Medium (9 blooms)", price: 1299 }, { label: "Large (15 blooms)", price: 1899 }],
    }),
  mk("sample-bl-2", "Bouquet Letter – Grand", "bouquet-letters", 2199,
    "Our statement piece: a bigger bouquet, a longer letter, premium wrapping and a message card.",
    pics("bouquetLetter", 3, 1), { customType: "bouquet", stock: 5 }),
  mk("sample-sb-1", "Satin Rose Bouquet", "satin-bouquets", 799,
    "Handmade satin roses that stay beautiful forever. Choose your colours in the order note.",
    pics("bouquet", 3, 0), { featured: true, collection: "Rakhi & Festive" }),
  mk("sample-sb-2", "Mini Satin Posy", "satin-bouquets", 499, "A small, sweet posy for pocket-friendly gifting.",
    pics("bouquet", 3, 3), { collection: "Rakhi & Festive" }),
  mk("sample-pa-1", "Pop Art Portrait (A4)", "pop-art", 1499,
    "Send me a photo and get a bold pop-art portrait, hand-painted on A4 and ready to frame.",
    pics("popArt", 3, 0)),
  mk("sample-pa-2", "Pop Art Couple Portrait", "pop-art", 1999, "A statement anniversary gift in loud, happy colours.",
    pics("popArt", 3, 2)),
  mk("sample-sk-1", "Pencil Sketch Portrait", "sketches", 999,
    "A detailed hand-drawn pencil portrait from your favourite photo.", pics("sketch", 3, 0), { featured: true }),
  mk("sample-cr-1", "Crochet Flower Bouquet", "crochet", 699, "Soft crochet blooms stitched one loop at a time.",
    pics("crochet", 3, 0), { collection: "Rakhi & Festive" }),
  mk("sample-cr-2", "Crochet Sunflower Charm", "crochet", 249, "A tiny stitched sunflower for your keys or bag.",
    pics("crochet", 3, 2), { stock: 12 }),
  mk("sample-rk-1", "Resin Initial Keychain", "resin-keychains", 299,
    "Your initial, pressed flowers and glitter, set in glossy resin.", pics("resin", 3, 0), { featured: true }),
  mk("sample-rk-2", "Resin Flower Keychain", "resin-keychains", 249, "Real pressed flowers preserved in clear resin.",
    pics("resin", 3, 2)),
];

export const SAMPLE_GALLERY = [
  ...pics("letter", 3, 3, 900), ...pics("bouquet", 4, 0, 900), ...pics("popArt", 3, 1, 900),
  ...pics("sketch", 2, 1, 900), ...pics("crochet", 2, 0, 900), ...pics("resin", 2, 0, 900),
].map((image, i) => ({
  id: "sg-" + i,
  image,
  thumb: image.replace("w=900", "w=500"),
  title: "",
  category: ["Letters", "Letters", "Letters", "Bouquets", "Bouquets", "Bouquets", "Bouquets", "Pop Art", "Pop Art", "Pop Art", "Sketches", "Sketches", "Crochet", "Crochet", "Resin", "Resin"][i],
  createdAt: 0,
}));

export const SAMPLE_REVIEWS = [
  { id: "r1", name: "Sample Customer", rating: 5, text: "Add a real review from a happy customer here.", product: "Custom letter", approved: true },
  { id: "r2", name: "Sample Customer", rating: 5, text: "Ask customers on Instagram for a screenshot of their kind words.", product: "Satin bouquet", approved: true },
  { id: "r3", name: "Sample Customer", rating: 5, text: "Real reviews are what turn visitors into buyers.", product: "Resin keychain", approved: true },
];
