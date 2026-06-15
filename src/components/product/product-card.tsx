"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { ProductCard as ProductCardType } from "@/types";

export function ProductCard({ product }: { product: ProductCardType }) {
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.basePrice) / product.compareAtPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
      className="group relative"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt ?? product.name}
              fill
              sizes="(max-width:768px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}

          <div className="absolute left-3 top-3 flex flex-col gap-2">
            {product.isLimited && <Badge variant="gold">Limited</Badge>}
            {product.isNewArrival && <Badge variant="outline">New</Badge>}
            {discount > 0 && <Badge variant="destructive">-{discount}%</Badge>}
            {product.type === "PRINT_ON_DEMAND" && (
              <Badge variant="gold">Customizable</Badge>
            )}
          </div>

          <button
            aria-label="Add to wishlist"
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/40 opacity-0 backdrop-blur transition-opacity hover:bg-black/60 group-hover:opacity-100"
            onClick={(e) => e.preventDefault()}
          >
            <Heart className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-1">
          <h3 className="text-sm font-medium leading-tight">{product.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              {formatPrice(product.basePrice, product.currency)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.compareAtPrice, product.currency)}
              </span>
            )}
          </div>
          {product.reviewCount > 0 && (
            <p className="text-xs text-muted-foreground">
              ★ {product.rating.toFixed(1)} ({product.reviewCount})
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
