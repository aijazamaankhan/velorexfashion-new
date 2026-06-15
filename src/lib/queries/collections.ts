import { prisma } from "@/lib/prisma";

const FALLBACK = [
  { id: "c1", name: "Signature Collection", slug: "signature", type: "SIGNATURE", description: "The core Velorex line.", heroImage: "photo-1483985988355-763728e1935b" },
  { id: "c2", name: "Design Collection", slug: "design", type: "DESIGN", description: "From Velorex Design studio.", heroImage: "photo-1441986300917-64674bd600d8" },
  { id: "c3", name: "Music Collection", slug: "music", type: "MUSIC", description: "In collaboration with Velorex Music.", heroImage: "photo-1493225457124-a3eb161ffa5f" },
  { id: "c4", name: "Limited Drops", slug: "limited-drops", type: "LIMITED_DROP", description: "Exclusive, time-limited releases.", heroImage: "photo-1490481651871-ab68de25d43d" },
  { id: "c5", name: "Creator Collection", slug: "creator", type: "CREATOR", description: "Community-designed pieces.", heroImage: "photo-1558769132-cb1aea458c5e" },
];

export async function getCollections() {
  try {
    const cols = await prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { position: "asc" },
    });
    return cols.length ? cols : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

export async function getCollectionBySlug(slug: string) {
  try {
    return await prisma.collection.findUnique({
      where: { slug },
      include: {
        products: {
          include: {
            product: {
              include: { images: { take: 2, orderBy: { position: "asc" } } },
            },
          },
        },
      },
    });
  } catch {
    return null;
  }
}
