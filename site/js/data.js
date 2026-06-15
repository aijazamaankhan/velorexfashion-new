/* Velorex Fashion — sample catalog (no backend). Prices in paise (₹ x100). */
window.VELOREX = window.VELOREX || {};

VELOREX.categories = [
  { name: "Oversized T-Shirts", slug: "oversized-tshirts" },
  { name: "Premium T-Shirts", slug: "premium-tshirts" },
  { name: "Hoodies", slug: "hoodies" },
  { name: "Sweatshirts", slug: "sweatshirts" },
  { name: "Joggers", slug: "joggers" },
  { name: "Jackets", slug: "jackets" },
  { name: "Caps", slug: "caps" },
  { name: "Tote Bags", slug: "tote-bags" },
];

VELOREX.collections = [
  { name: "Signature Collection", slug: "signature", img: "1483985988355-763728e1935b", desc: "The core Velorex line." },
  { name: "Design Collection", slug: "design", img: "1441986300917-64674bd600d8", desc: "From Velorex Design studio." },
  { name: "Music Collection", slug: "music", img: "1493225457124-a3eb161ffa5f", desc: "In collaboration with Velorex Music." },
  { name: "Limited Drops", slug: "limited-drops", img: "1490481651871-ab68de25d43d", desc: "Exclusive, time-limited releases." },
  { name: "Creator Collection", slug: "creator", img: "1558769132-cb1aea458c5e", desc: "Community-designed pieces." },
];

VELOREX.colors = [
  { name: "Black", hex: "#000000" },
  { name: "Bone", hex: "#E7E0D3" },
  { name: "Gold", hex: "#D4AF37" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Charcoal", hex: "#2B2B2B" },
  { name: "Olive", hex: "#556B2F" },
];

VELOREX.sizes = ["S", "M", "L", "XL", "XXL"];

const u = (id) =>
  typeof id === "string" && id.startsWith("http")
    ? id
    : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

VELOREX.products = [
  { id: "p1", name: "Velorex Oversized Tee — Culture", slug: "velorex-oversized-culture", category: "oversized-tshirts", price: 149900, compareAt: 187400, rating: 4.8, reviews: 124, sold: 412, tags: ["featured","best"], imgs: ["1521572163474-6864f9cf17ab","1583743814966-8936f5b7be1a"] },
  { id: "p2", name: "Premium Heavyweight Tee", slug: "premium-heavyweight-tee", category: "premium-tshirts", price: 129900, compareAt: 162400, rating: 4.7, reviews: 203, sold: 880, tags: ["new"], imgs: ["1576566588028-4147f3842f27","1503341504253-dff4815485f1"] },
  { id: "p3", name: "Velorex Signature Hoodie", slug: "velorex-signature-hoodie", category: "hoodies", price: 399900, compareAt: 499900, rating: 4.9, reviews: 86, sold: 305, tags: ["featured","best"], imgs: ["1556821840-3a63f95609a7","1620799140408-edc6dcb6d633"] },
  { id: "p4", name: "Studio Sweatshirt", slug: "studio-sweatshirt", category: "sweatshirts", price: 299900, compareAt: null, rating: 4.6, reviews: 58, sold: 142, tags: ["new"], imgs: ["1620799140408-edc6dcb6d633","1434389677669-e08b4cac3105"] },
  { id: "p5", name: "Tech Joggers", slug: "tech-joggers", category: "joggers", price: 279900, compareAt: null, rating: 4.5, reviews: 77, sold: 210, tags: [], imgs: ["1552902865-b72c031ac5ea","1506629082955-511b1aa562c8"] },
  { id: "p6", name: "Velorex Bomber Jacket", slug: "velorex-bomber-jacket", category: "jackets", price: 649900, compareAt: 812400, rating: 5.0, reviews: 41, sold: 96, tags: ["featured","limited"], imgs: ["1551028719-00167b16eac5","1591047139829-d91aecb6caea"] },
  { id: "p7", name: "Monogram Cap", slug: "monogram-cap", category: "caps", price: 89900, compareAt: null, rating: 4.4, reviews: 33, sold: 150, tags: [], imgs: ["1588850561407-ed78c282e89b","1521369909029-2afed882baee"] },
  { id: "p8", name: "Canvas Tote", slug: "canvas-tote", category: "tote-bags", price: 79900, compareAt: null, rating: 4.3, reviews: 19, sold: 88, tags: ["new"], imgs: ["1597484661643-2f5fef640dd1","1544816155-12df9643f363"] },
  { id: "p9", name: "Velorex Relaxed Tee — Mono", slug: "velorex-relaxed-mono", category: "oversized-tshirts", price: 139900, compareAt: 169900, rating: 4.6, reviews: 64, sold: 175, tags: ["best"], imgs: ["1583743814966-8936f5b7be1a","1521572163474-6864f9cf17ab"] },
  { id: "p10", name: "Heavyweight Zip Hoodie", slug: "heavyweight-zip-hoodie", category: "hoodies", price: 429900, compareAt: 537400, rating: 4.8, reviews: 52, sold: 130, tags: ["featured"], imgs: ["1578768079052-aa76e52ff62e","1556821840-3a63f95609a7"] },
  { id: "p11", name: "Court Jacket", slug: "court-jacket", category: "jackets", price: 559900, compareAt: null, rating: 4.7, reviews: 28, sold: 60, tags: ["limited"], imgs: ["1591047139829-d91aecb6caea","1551028719-00167b16eac5"] },
  { id: "p12", name: "Essential Crew Sweatshirt", slug: "essential-crew-sweatshirt", category: "sweatshirts", price: 269900, compareAt: null, rating: 4.5, reviews: 90, sold: 240, tags: ["best"], imgs: ["1434389677669-e08b4cac3105","1620799140408-edc6dcb6d633"] },
];

/* ============================================================================
   YOUR QIKINK "MY PRODUCTS" (pushed from https://qikink.com)
   These mirror the products in your Qikink dashboard (name, price, variants).

   TO SHOW YOUR REAL DESIGN MOCKUPS:
   In Qikink → Products → My Products, open a product (or right-click its
   thumbnail) and "Copy image address". It will be a public URL like
   https://qikink-stores.s3.ap-south-1.amazonaws.com/assets/mockups/...
   Paste it into that product's `imgs` array below (first = main image).

   Prices below are in paise (₹ × 100). `productId` is your Qikink Product ID.
   The placeholder images are generic Qikink garment mockups until you swap in
   your own. For full automation, use the Qikink API (see notes in chat).
   ============================================================================ */
const QK = "https://qikink-stores.s3.ap-south-1.amazonaws.com/assets/mockups";

VELOREX.qikink = [
  { id: "qk1", productId: "62971670", name: "Unisex Terry Oversized Tee", slug: "unisex-terry-oversized-tee", category: "oversized-tshirts", price: 74900, compareAt: 79900, rating: 4.8, reviews: 36, sold: 120, colorsCount: 4, variants: 16, print: "DTF", tags: ["qikink", "featured", "best"], imgs: [QK + "/2/3c5206a9-268b-41bc-9dfa-d75511b34045.jpg", QK + "/2/5b036a08-b247-4117-90b8-4c37e7837258.webp"] },
  { id: "qk2", productId: "62971512", name: "Unisex Basic T-Shirt", slug: "unisex-basic-tshirt", category: "premium-tshirts", price: 64900, compareAt: 74900, rating: 4.7, reviews: 51, sold: 210, colorsCount: 5, variants: 20, print: "DTF", tags: ["qikink", "new"], imgs: [QK + "/2/05285db3-9d73-4c14-96fc-31c5765ddd2e.webp", QK + "/2/644bff25-c91c-4d85-93de-e274b6a60146.webp"] },
  { id: "qk3", productId: "62968626", name: "Unisex Oversized Classic T-Shirt", slug: "unisex-oversized-classic-tshirt", category: "oversized-tshirts", price: 74900, compareAt: 79900, rating: 4.9, reviews: 22, sold: 96, colorsCount: 2, variants: 8, print: "DTF", tags: ["qikink", "featured"], imgs: [QK + "/2/f6055cac-2f14-411b-a1f4-7b645d491813.webp", QK + "/2/ab2c1bd0-51b5-4b82-a27b-6e13f8e4e1cd.webp"] },
  { id: "qk4", productId: "62953886", name: "Female Cropped Hoodie", slug: "female-cropped-hoodie", category: "hoodies", price: 69900, compareAt: 74900, rating: 4.8, reviews: 28, sold: 80, colorsCount: 4, variants: 12, print: "DTF", tags: ["qikink", "new", "best"], imgs: [QK + "/5/9bd43925-3bff-4f53-9d92-80c14714fd19.jpg", QK + "/5/9f6abf27-4402-422c-9df4-c46773dbd2ef.webp"] },
  { id: "qk5", productId: "62949710", name: "Women's Classic T-Shirt", slug: "womens-classic-tshirt", category: "premium-tshirts", price: 49900, compareAt: 54900, rating: 4.6, reviews: 64, sold: 240, colorsCount: 9, variants: 36, print: "DTF", tags: ["qikink", "best"], imgs: [QK + "/2/68833db0-f19b-41cc-b4f1-42e8684d4447.webp", QK + "/2/3c5206a9-268b-41bc-9dfa-d75511b34045.jpg"] },
  { id: "qk6", productId: "62949380", name: "Women's Raglan T-Shirt", slug: "womens-raglan-tshirt", category: "premium-tshirts", price: 59900, compareAt: 64900, rating: 4.5, reviews: 19, sold: 60, colorsCount: 2, variants: 6, print: "DTF", tags: ["qikink", "new"], imgs: [QK + "/2/644bff25-c91c-4d85-93de-e274b6a60146.webp", QK + "/2/05285db3-9d73-4c14-96fc-31c5765ddd2e.webp"] },
];

// Surface your Qikink products first in the catalog.
VELOREX.products = VELOREX.qikink.concat(VELOREX.products);

/* ----------------------------------------------------------------------------
   Catalog store — the storefront reads products from here. The admin panel
   writes to localStorage("velorex-catalog"); if present it overrides the seed,
   so products added/edited in admin appear across the shop, home and search.
---------------------------------------------------------------------------- */
VELOREX.seedProducts = VELOREX.products.slice();
VELOREX.Catalog = {
  all() {
    try {
      const c = JSON.parse(localStorage.getItem("velorex-catalog"));
      return Array.isArray(c) && c.length ? c : VELOREX.seedProducts;
    } catch { return VELOREX.seedProducts; }
  },
  save(list) {
    localStorage.setItem("velorex-catalog", JSON.stringify(list));
    VELOREX.products = list;
    try { document.dispatchEvent(new CustomEvent("catalog:change")); } catch {}
  },
  reset() {
    localStorage.removeItem("velorex-catalog");
    VELOREX.products = VELOREX.seedProducts.slice();
  },
};
// Active catalog used by every storefront page.
VELOREX.products = VELOREX.Catalog.all();

VELOREX.imgUrl = u;
