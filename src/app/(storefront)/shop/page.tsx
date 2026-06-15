import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopFilters } from "@/components/shop/shop-filters";
import { ProductCard } from "@/components/product/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getShopProducts } from "@/lib/queries/products";
import type { ShopFilters as Filters } from "@/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse premium Velorex Fashion apparel — tees, hoodies, jackets and more.",
};

type SearchParams = Promise<Record<string, string | undefined>>;

function parseFilters(sp: Record<string, string | undefined>): Filters {
  return {
    category: sp.category,
    collection: sp.collection,
    q: sp.q,
    sort: sp.sort,
    colors: sp.colors?.split(","),
    sizes: sp.sizes?.split(","),
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    page: sp.page ? Number(sp.page) : 1,
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const { products, total } = await getShopProducts(filters);

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <div className="mb-10">
        <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">
          The Collection
        </p>
        <h1 className="display-heading text-4xl md:text-6xl">Shop All</h1>
        <p className="mt-3 text-sm text-muted-foreground">{total} products</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <ShopFilters />
        </Suspense>

        <div>
          {products.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-white/10 text-muted-foreground">
              No products match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
