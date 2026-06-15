import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { ProductCard as ProductCardType } from "@/types";

export function ProductRail({
  title,
  subtitle,
  products,
  viewAllHref = "/shop",
}: {
  title: string;
  subtitle?: string;
  products: ProductCardType[];
  viewAllHref?: string;
}) {
  if (!products.length) return null;

  return (
    <section className="container-px mx-auto max-w-[1440px] py-20">
      <div className="mb-10 flex items-end justify-between">
        <div>
          {subtitle && (
            <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">
              {subtitle}
            </p>
          )}
          <h2 className="display-heading text-3xl md:text-5xl">{title}</h2>
        </div>
        <Link
          href={viewAllHref}
          className="hidden items-center gap-2 text-sm uppercase tracking-wider text-foreground/70 transition-colors hover:text-gold md:flex"
        >
          View all <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
