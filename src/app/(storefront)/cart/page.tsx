"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { computeOrderTotals } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export default function CartPage() {
  const { items, updateQuantity, removeItem, couponCode, setCoupon } =
    useCartStore();
  const [code, setCode] = useState("");
  const [coupon, setAppliedCoupon] = useState<null | {
    type: "PERCENTAGE" | "FIXED" | "FREE_SHIPPING";
    value: number;
    minSubtotal: number;
    maxDiscount?: number | null;
  }>(null);

  const totals = computeOrderTotals(
    items.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity })),
    coupon
  );

  async function applyCoupon() {
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: totals.subtotal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAppliedCoupon(data.coupon);
      setCoupon(code.toUpperCase());
      toast.success("Coupon applied.");
    } catch (e) {
      toast.error((e as Error).message || "Invalid coupon.");
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-px mx-auto flex min-h-[60vh] max-w-[1440px] flex-col items-center justify-center pt-28 text-center">
        <ShoppingBag className="mb-6 size-16 text-muted-foreground" />
        <h1 className="display-heading text-3xl">Your bag is empty</h1>
        <p className="mt-2 text-muted-foreground">
          Discover premium pieces and limited drops.
        </p>
        <Button asChild variant="gold" size="lg" className="mt-8">
          <Link href="/shop">Shop Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <h1 className="display-heading mb-10 text-4xl md:text-5xl">Your Bag</h1>

      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 border-b border-white/10 pb-6">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-secondary md:size-28">
                {item.imageUrl && (
                  <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium">{item.name}</h3>
                      {item.variantLabel && (
                        <p className="text-sm text-muted-foreground">{item.variantLabel}</p>
                      )}
                      {item.isCustom && (
                        <p className="text-xs text-gold">Custom Design</p>
                      )}
                    </div>
                    <button onClick={() => removeItem(item.id)} aria-label="Remove">
                      <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 rounded-md border border-white/15">
                    <button
                      className="px-3 py-2"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="text-sm">{item.quantity}</span>
                    <button
                      className="px-3 py-2"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <span className="font-semibold">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-lg border border-white/10 bg-card/40 p-6">
          <h2 className="font-display text-lg font-semibold">Order Summary</h2>

          <div className="mt-6 flex gap-2">
            <Input
              placeholder="Promo code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button variant="outline" onClick={applyCoupon}>Apply</Button>
          </div>

          <Separator className="my-6" />

          <dl className="space-y-3 text-sm">
            <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
            {totals.discountTotal > 0 && (
              <Row label="Discount" value={`- ${formatPrice(totals.discountTotal)}`} accent />
            )}
            <Row
              label="Shipping"
              value={totals.shippingTotal === 0 ? "Free" : formatPrice(totals.shippingTotal)}
            />
            <Row label="Tax (GST)" value={formatPrice(totals.taxTotal)} />
          </dl>

          <Separator className="my-6" />

          <div className="flex items-center justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(totals.total)}</span>
          </div>

          <Button asChild variant="gold" size="lg" className="mt-6 w-full">
            <Link href="/checkout">Proceed to Checkout</Link>
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={accent ? "text-gold" : ""}>{value}</dd>
    </div>
  );
}
