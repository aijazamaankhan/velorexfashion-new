export const SITE = {
  name: "Velorex Fashion",
  tagline: "Wear The Culture",
  description:
    "Premium Apparel • Print On Demand • Limited Drops. Velorex Fashion — luxury streetwear from the Velorex creative ecosystem.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

export const ECOSYSTEM: ReadonlyArray<{
  key: string;
  name: string;
  label: string;
  description: string;
  href: string;
  primary?: boolean;
}> = [
  {
    key: "design",
    name: "Velorex Design",
    label: "Creative Studio",
    description: "Brand systems, art direction & visual identity.",
    href: "https://velorex.design",
  },
  {
    key: "music",
    name: "Velorex Music",
    label: "Music & Culture",
    description: "Sound, releases & cultural collaborations.",
    href: "https://velorex.music",
  },
  {
    key: "fashion",
    name: "Velorex Fashion",
    label: "Fashion Brand",
    description: "Premium apparel & print-on-demand streetwear.",
    href: "/",
    primary: true,
  },
];

export const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "Customize", href: "/studio" },
  { label: "Drops", href: "/collections/limited-drops" },
  { label: "About", href: "/about" },
] as const;

export const CATEGORIES = [
  "Oversized T-Shirts",
  "Premium T-Shirts",
  "Hoodies",
  "Sweatshirts",
  "Joggers",
  "Jackets",
  "Caps",
  "Tote Bags",
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export const PRODUCT_COLORS = [
  { name: "Black", hex: "#000000" },
  { name: "Bone", hex: "#E7E0D3" },
  { name: "Gold", hex: "#D4AF37" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Charcoal", hex: "#2B2B2B" },
  { name: "Olive", hex: "#556B2F" },
] as const;

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Best Selling", value: "best-selling" },
  { label: "Top Rated", value: "top-rated" },
] as const;

export const ORDER_STATUS_FLOW = [
  "PENDING",
  "PROCESSING",
  "PRINTING",
  "SHIPPED",
  "DELIVERED",
] as const;

export const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 2999
) * 100;

export const SHIPPING_FLAT_RATE = 9900; // ₹99
export const TAX_RATE = 0.05; // 5% GST illustrative

export const POD_PRODUCT_TYPES = [
  { key: "tshirt", label: "T-Shirt", basePrice: 159900 },
  { key: "hoodie", label: "Hoodie", basePrice: 429900 },
  { key: "sweatshirt", label: "Sweatshirt", basePrice: 329900 },
  { key: "tote", label: "Tote Bag", basePrice: 99900 },
] as const;

export const POD_FONTS = [
  "Inter",
  "Space Grotesk",
  "Bebas Neue",
  "Anton",
  "Playfair Display",
  "Courier New",
] as const;
