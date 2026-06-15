"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/store/cart-store";

interface Variant {
  id: string;
  color: string;
  colorHex?: string | null;
  size: string;
  price?: number | null;
  inventory?: { quantity: number; reserved: number } | null;
}

export function ProductPurchase({
  product,
}: {
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: number;
    compareAtPrice?: number | null;
    currency: string;
    description: string;
    rating: number;
    reviewCount: number;
    image?: string;
    variants: Variant[];
  };
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const colors = useMemo(
    () =>
      Array.from(
        new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()
      ).map(([color, hex]) => ({ color, hex })),
    [product.variants]
  );
  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants]
  );

  const [color, setColor] = useState(colors[0]?.color ?? "");
  const [size, setSize] = useState("");

  const selectedVariant = product.variants.find(
    (v) => v.color === color && v.size === size
  );
  const price = selectedVariant?.price ?? product.basePrice;
  const stock = selectedVariant?.inventory
    ? selectedVariant.inventory.quantity - selectedVariant.inventory.reserved
    : 10;

  function buildLine() {
    return {
      id: selectedVariant?.id ?? `${product.id}-${color}-${size}`,
      productId: product.id,
      variantId: selectedVariant?.id,
      name: product.name,
      variantLabel: `${color} / ${size}`,
      imageUrl: product.image,
      unitPrice: price,
      quantity: 1,
    };
  }

  function addToCart() {
    if (!size) return toast.error("Select a size first.");
    addItem(buildLine());
    toast.success("Added to bag.");
  }

  function buyNow() {
    if (!size) return toast.error("Select a size first.");
    addItem(buildLine());
    router.push("/checkout");
  }

  return (
    <div className="space-y-6">
      <div>
        {product.compareAtPrice && product.compareAtPrice > price && (
          <Badge variant="destructive" className="mb-3">
            Save {formatPrice(product.compareAtPrice - price, product.currency)}
          </Badge>
        )}
        <h1 className="display-heading text-3xl md:text-4xl">{product.name}</h1>
        {product.reviewCount > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            ★ {product.rating.toFixed(1)} · {product.reviewCount} reviews
          </p>
        )}
        <div className="mt-4 flex items-center gap-3">
          <span className="text-2xl font-semibold">
            {formatPrice(price, product.currency)}
          </span>
          {product.compareAtPrice && (
            <span className="text-muted-foreground line-through">
              {formatPrice(product.compareAtPrice, product.currency)}
            </span>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {product.description}
      </p>

      {/* Color */}
      {colors.length > 0 && (
        <div>
          <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
            Color: <span className="text-foreground">{color}</span>
          </p>
          <div className="flex gap-2">
            {colors.map((c) => (
              <button
                key={c.color}
                onClick={() => setColor(c.color)}
                title={c.color}
                className={cn(
                  "size-8 rounded-full border-2 transition-all",
                  color === c.color ? "border-gold scale-110" : "border-white/20"
                )}
                style={{ backgroundColor: c.hex ?? "#333" }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Size */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Size
          </p>
          <button className="text-xs text-gold hover:underline">Size guide</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={cn(
                "flex h-11 min-w-12 items-center justify-center rounded-md border text-sm transition-colors",
                size === s
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-white/15 hover:border-gold/40"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <p
        className={cn(
          "flex items-center gap-2 text-sm",
          stock > 0 ? "text-emerald-400" : "text-destructive"
        )}
      >
        {stock > 0 ? (
          <>
            <Check className="size-4" /> In stock
            {stock <= 5 && ` — only ${stock} left`}
          </>
        ) : (
          "Out of stock"
        )}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={addToCart} size="lg" className="flex-1" disabled={stock <= 0}>
          <ShoppingBag className="size-4" /> Add to Bag
        </Button>
        <Button onClick={buyNow} variant="gold" size="lg" className="flex-1" disabled={stock <= 0}>
          Buy Now
        </Button>
        <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Wishlist">
          <Heart className="size-4" />
        </Button>
      </div>
    </div>
  );
}
