import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductReviews } from "@/components/product/product-reviews";
import { ProductRail } from "@/components/home/product-rail";
import { getProductBySlug, getFeaturedProducts } from "@/lib/queries/products";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import { PRODUCT_COLORS, SIZES } from "@/lib/constants";
import { formatPrice, absoluteUrl } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

/** Build a renderable product when the DB is unavailable, from sample data. */
function sampleFallback(slug: string) {
  const p = SAMPLE_PRODUCTS.find((x) => x.slug === slug) ?? SAMPLE_PRODUCTS[0];
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description:
      "Premium streetwear crafted by Velorex Fashion — heavyweight fabric, refined fit, designed to wear the culture.",
    basePrice: p.basePrice,
    compareAtPrice: p.compareAtPrice,
    currency: p.currency,
    rating: p.rating,
    reviewCount: p.reviewCount,
    images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
    variants: PRODUCT_COLORS.slice(0, 3).flatMap((c) =>
      SIZES.map((s) => ({
        id: `${p.id}-${c.name}-${s}`,
        color: c.name,
        colorHex: c.hex,
        size: s,
        price: null,
        inventory: { quantity: 12, reserved: 0 },
      }))
    ),
    reviews: [] as never[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProductBySlug(slug)) ?? sampleFallback(slug);
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const dbProduct = await getProductBySlug(slug);
  const product = dbProduct ?? sampleFallback(slug);
  if (!product) notFound();

  const related = await getFeaturedProducts(4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      price: (product.basePrice / 100).toFixed(2),
      priceCurrency: product.currency,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/products/${product.slug}`),
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          }
        : undefined,
  };

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-8 text-xs uppercase tracking-widest text-muted-foreground">
        <Link href="/" className="hover:text-gold">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-gold">Shop</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <ProductPurchase
          product={{
            ...product,
            image: product.images[0]?.url,
          }}
        />
      </div>

      <ProductReviews
        productId={product.id}
        rating={product.rating}
        reviewCount={product.reviewCount}
        reviews={(product as { reviews?: { id: string; rating: number; title: string | null; body: string | null; user: { firstName: string | null } }[] }).reviews ?? []}
      />

      <ProductRail title="You May Also Like" products={related} />
    </div>
  );
}
