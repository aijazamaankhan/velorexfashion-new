import { Hero } from "@/components/home/hero";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { ProductRail } from "@/components/home/product-rail";
import { EcosystemSection } from "@/components/home/ecosystem-section";
import { CustomizeCTA } from "@/components/home/customize-cta";
import {
  getFeaturedProducts,
  getNewArrivals,
  getBestSellers,
  getLimitedDrops,
} from "@/lib/queries/products";

export const revalidate = 120;

export default async function HomePage() {
  const [featured, newArrivals, bestSellers, drops] = await Promise.all([
    getFeaturedProducts(8),
    getNewArrivals(4),
    getBestSellers(4),
    getLimitedDrops(4),
  ]);

  return (
    <>
      <Hero />
      <FeaturedCollections />
      <ProductRail
        title="New Arrivals"
        subtitle="Just Dropped"
        products={newArrivals}
        viewAllHref="/shop?sort=newest"
      />
      <ProductRail
        title="Best Sellers"
        subtitle="Most Wanted"
        products={bestSellers}
        viewAllHref="/shop?sort=best-selling"
      />
      <EcosystemSection />
      <ProductRail
        title="Featured Products"
        subtitle="Editor's Pick"
        products={featured}
      />
      <CustomizeCTA />
      <ProductRail
        title="Limited Drops"
        subtitle="While Stocks Last"
        products={drops}
        viewAllHref="/collections/limited-drops"
      />
    </>
  );
}
