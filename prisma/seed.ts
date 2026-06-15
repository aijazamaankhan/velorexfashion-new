import { PrismaClient, ProductType, ProductStatus, CollectionType } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Oversized T-Shirts", slug: "oversized-tshirts" },
  { name: "Premium T-Shirts", slug: "premium-tshirts" },
  { name: "Hoodies", slug: "hoodies" },
  { name: "Sweatshirts", slug: "sweatshirts" },
  { name: "Joggers", slug: "joggers" },
  { name: "Jackets", slug: "jackets" },
  { name: "Caps", slug: "caps" },
  { name: "Tote Bags", slug: "tote-bags" },
];

const COLLECTIONS = [
  { name: "Signature Collection", slug: "signature", type: CollectionType.SIGNATURE, isFeatured: true },
  { name: "Design Collection", slug: "design", type: CollectionType.DESIGN, isFeatured: true },
  { name: "Music Collection", slug: "music", type: CollectionType.MUSIC, isFeatured: true },
  { name: "Limited Drops", slug: "limited-drops", type: CollectionType.LIMITED_DROP, isFeatured: true },
  { name: "Creator Collection", slug: "creator", type: CollectionType.CREATOR, isFeatured: false },
];

const SIZES = ["S", "M", "L", "XL", "XXL"];
const COLORS = [
  { color: "Black", colorHex: "#000000" },
  { color: "Bone", colorHex: "#E7E0D3" },
  { color: "Gold", colorHex: "#D4AF37" },
];

const PRODUCTS = [
  { name: "Velorex Oversized Tee — Culture", slug: "velorex-oversized-culture", category: "oversized-tshirts", price: 149900, type: ProductType.READY_MADE, flags: { isFeatured: true, isBestSeller: true } },
  { name: "Premium Heavyweight Tee", slug: "premium-heavyweight-tee", category: "premium-tshirts", price: 129900, type: ProductType.READY_MADE, flags: { isNewArrival: true } },
  { name: "Velorex Signature Hoodie", slug: "velorex-signature-hoodie", category: "hoodies", price: 399900, type: ProductType.READY_MADE, flags: { isFeatured: true, isBestSeller: true } },
  { name: "Studio Sweatshirt", slug: "studio-sweatshirt", category: "sweatshirts", price: 299900, type: ProductType.READY_MADE, flags: { isNewArrival: true } },
  { name: "Tech Joggers", slug: "tech-joggers", category: "joggers", price: 279900, type: ProductType.READY_MADE, flags: {} },
  { name: "Velorex Bomber Jacket", slug: "velorex-bomber-jacket", category: "jackets", price: 649900, type: ProductType.READY_MADE, flags: { isLimited: true, isFeatured: true } },
  { name: "Monogram Cap", slug: "monogram-cap", category: "caps", price: 89900, type: ProductType.READY_MADE, flags: {} },
  { name: "Canvas Tote", slug: "canvas-tote", category: "tote-bags", price: 79900, type: ProductType.READY_MADE, flags: { isNewArrival: true } },
  { name: "Custom Print Tee", slug: "custom-print-tee", category: "premium-tshirts", price: 159900, type: ProductType.PRINT_ON_DEMAND, flags: {} },
  { name: "Custom Print Hoodie", slug: "custom-print-hoodie", category: "hoodies", price: 429900, type: ProductType.PRINT_ON_DEMAND, flags: {} },
];

const IMG = (seed: string) =>
  `https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80#${seed}`;

async function main() {
  console.log("🌱 Seeding Velorex Fashion…");

  const categoryMap = new Map<string, string>();
  for (const [i, c] of CATEGORIES.entries()) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, position: i },
    });
    categoryMap.set(c.slug, cat.id);
  }

  const collectionMap = new Map<string, string>();
  for (const [i, col] of COLLECTIONS.entries()) {
    const created = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: {},
      create: { ...col, position: i, description: `${col.name} by Velorex Fashion.` },
    });
    collectionMap.set(col.slug, created.id);
  }

  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: `${p.name}. Premium streetwear crafted by Velorex Fashion — heavyweight fabric, refined fit, designed to wear the culture.`,
        type: p.type,
        status: ProductStatus.ACTIVE,
        basePrice: p.price,
        compareAtPrice: Math.round(p.price * 1.25),
        categoryId: categoryMap.get(p.category),
        ...p.flags,
        metaTitle: `${p.name} | Velorex Fashion`,
        metaDescription: `Shop ${p.name} — premium apparel from Velorex Fashion.`,
        images: {
          create: COLORS.map((c, idx) => ({
            url: IMG(`${p.slug}-${c.color}`),
            alt: `${p.name} ${c.color}`,
            color: c.color,
            position: idx,
          })),
        },
        variants: {
          create: COLORS.flatMap((c) =>
            SIZES.map((size, sIdx) => ({
              sku: `${p.slug}-${c.color}-${size}`.toUpperCase().replace(/\s+/g, "-"),
              color: c.color,
              colorHex: c.colorHex,
              size,
              position: sIdx,
              inventory: { create: { quantity: 25, warehouse: "MAIN" } },
            }))
          ),
        },
      },
    });

    // attach print area for POD products
    if (p.type === ProductType.PRINT_ON_DEMAND) {
      await prisma.printArea.upsert({
        where: { productId: product.id },
        update: {},
        create: {
          productId: product.id,
          basePrintFee: 30000,
          regions: {
            FRONT: { x: 0.3, y: 0.25, width: 0.4, height: 0.45, maxDpi: 300 },
            BACK: { x: 0.3, y: 0.2, width: 0.4, height: 0.5, maxDpi: 300 },
          },
        },
      });
    }

    // attach to a collection round-robin
    const slugs = Array.from(collectionMap.keys());
    const colSlug = slugs[Math.abs(hash(p.slug)) % slugs.length];
    await prisma.productCollection.upsert({
      where: { productId_collectionId: { productId: product.id, collectionId: collectionMap.get(colSlug)! } },
      update: {},
      create: { productId: product.id, collectionId: collectionMap.get(colSlug)! },
    });
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: { code: "WELCOME10", type: "PERCENTAGE", value: 10, description: "10% off your first order", maxDiscount: 50000 },
  });
  await prisma.coupon.upsert({
    where: { code: "FREESHIP" },
    update: {},
    create: { code: "FREESHIP", type: "FREE_SHIPPING", value: 0, description: "Free shipping" },
  });

  console.log("✅ Seed complete.");
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
