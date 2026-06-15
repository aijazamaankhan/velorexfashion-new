import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { getCollectionBySlug } from "@/lib/queries/collections";
import { getFeaturedProducts } from "@/lib/queries/products";
import type { ProductCard as ProductCardType } from "@/types";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const col = await getCollectionBySlug(slug);
  const name = col?.name ?? slug.replace(/-/g, " ");
  return { title: name, description: col?.description ?? `Shop the ${name} collection.` };
}

export default async function CollectionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const col = await getCollectionBySlug(slug);

  const products: ProductCardType[] = col?.products?.length
    ? col.products.map((pc) => pc.product as unknown as ProductCardType)
    : await getFeaturedProducts(8);

  const title = col?.name ?? slug.replace(/-/g, " ");

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <div className="mb-12">
        <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">Collection</p>
        <h1 className="display-heading text-4xl capitalize md:text-6xl">{title}</h1>
        {col?.description && (
          <p className="mt-3 max-w-2xl text-muted-foreground">{col.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
