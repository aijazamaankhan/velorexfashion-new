import { prisma } from "@/lib/prisma";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import type { ProductCard, ShopFilters } from "@/types";

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  basePrice: true,
  compareAtPrice: true,
  currency: true,
  rating: true,
  reviewCount: true,
  isLimited: true,
  isNewArrival: true,
  type: true,
  images: {
    select: { url: true, alt: true, color: true },
    orderBy: { position: "asc" as const },
    take: 2,
  },
} as const;

/** Wrap a query so the UI still renders with sample data if the DB is down. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[queries] DB unavailable, using sample data:", (err as Error).message);
    }
    return fallback;
  }
}

export function getFeaturedProducts(limit = 8): Promise<ProductCard[]> {
  return safe(
    () =>
      prisma.product.findMany({
        where: { status: "ACTIVE", isFeatured: true },
        select: cardSelect,
        take: limit,
        orderBy: { createdAt: "desc" },
      }) as Promise<ProductCard[]>,
    SAMPLE_PRODUCTS.slice(0, limit)
  );
}

export function getNewArrivals(limit = 8): Promise<ProductCard[]> {
  return safe(
    () =>
      prisma.product.findMany({
        where: { status: "ACTIVE", isNewArrival: true },
        select: cardSelect,
        take: limit,
        orderBy: { createdAt: "desc" },
      }) as Promise<ProductCard[]>,
    SAMPLE_PRODUCTS.filter((p) => p.isNewArrival).concat(SAMPLE_PRODUCTS).slice(0, limit)
  );
}

export function getBestSellers(limit = 8): Promise<ProductCard[]> {
  return safe(
    () =>
      prisma.product.findMany({
        where: { status: "ACTIVE", isBestSeller: true },
        select: cardSelect,
        take: limit,
        orderBy: { soldCount: "desc" },
      }) as Promise<ProductCard[]>,
    SAMPLE_PRODUCTS.slice(0, limit)
  );
}

export function getLimitedDrops(limit = 4): Promise<ProductCard[]> {
  return safe(
    () =>
      prisma.product.findMany({
        where: { status: "ACTIVE", isLimited: true },
        select: cardSelect,
        take: limit,
        orderBy: { createdAt: "desc" },
      }) as Promise<ProductCard[]>,
    SAMPLE_PRODUCTS.filter((p) => p.isLimited).concat(SAMPLE_PRODUCTS).slice(0, limit)
  );
}

const PAGE_SIZE = 12;

export async function getShopProducts(filters: ShopFilters) {
  const page = filters.page ?? 1;
  const orderBy =
    filters.sort === "price-asc"
      ? { basePrice: "asc" as const }
      : filters.sort === "price-desc"
        ? { basePrice: "desc" as const }
        : filters.sort === "best-selling"
          ? { soldCount: "desc" as const }
          : filters.sort === "top-rated"
            ? { rating: "desc" as const }
            : { createdAt: "desc" as const };

  return safe(
    async () => {
      const where = {
        status: "ACTIVE" as const,
        ...(filters.category && { category: { slug: filters.category } }),
        ...(filters.collection && {
          collections: { some: { collection: { slug: filters.collection } } },
        }),
        ...(filters.q && {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" as const } },
            { description: { contains: filters.q, mode: "insensitive" as const } },
          ],
        }),
        ...((filters.minPrice || filters.maxPrice) && {
          basePrice: {
            ...(filters.minPrice && { gte: filters.minPrice }),
            ...(filters.maxPrice && { lte: filters.maxPrice }),
          },
        }),
        ...(filters.colors?.length && {
          variants: { some: { color: { in: filters.colors } } },
        }),
        ...(filters.sizes?.length && {
          variants: { some: { size: { in: filters.sizes } } },
        }),
      };

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          select: cardSelect,
          orderBy,
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
        }),
        prisma.product.count({ where }),
      ]);

      return {
        products: products as ProductCard[],
        total,
        page,
        pageSize: PAGE_SIZE,
        hasMore: page * PAGE_SIZE < total,
      };
    },
    {
      products: SAMPLE_PRODUCTS,
      total: SAMPLE_PRODUCTS.length,
      page: 1,
      pageSize: PAGE_SIZE,
      hasMore: false,
    }
  );
}

export async function getProductBySlug(slug: string) {
  return safe(
    () =>
      prisma.product.findUnique({
        where: { slug },
        include: {
          images: { orderBy: { position: "asc" } },
          variants: {
            where: { isActive: true },
            include: { inventory: true },
            orderBy: { position: "asc" },
          },
          category: true,
          reviews: {
            where: { isApproved: true },
            include: { user: { select: { firstName: true, imageUrl: true } } },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
        },
      }),
    null
  );
}
