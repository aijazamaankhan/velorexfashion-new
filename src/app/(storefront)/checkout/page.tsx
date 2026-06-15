"use client";

import { useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCartStore } from "@/lib/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { computeOrderTotals } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Method = "RAZORPAY" | "STRIPE";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, clear } = useCartStore();
  const [method, setMethod] = useState<Method>("RAZORPAY");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "IN",
  });

  const totals = computeOrderTotals(
    items.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity }))
  );

  function update(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function placeOrder() {
    if (!form.fullName || !form.email || !form.line1 || !form.city || !form.postalCode) {
      return toast.error("Please complete your shipping details.");
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            variantId: i.variantId,
            designId: i.designId,
            name: i.name,
            variantLabel: i.variantLabel,
            imageUrl: i.imageUrl,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
          })),
          couponCode,
          address: form,
          provider: method,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");

      if (method === "STRIPE" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (method === "RAZORPAY" && data.razorpayOrder) {
        openRazorpay(data);
        return;
      }

      // COD / fallback
      clear();
      router.push(`/checkout/success?order=${data.orderNumber}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function openRazorpay(data: {
    razorpayOrder: { id: string; amount: number; currency: string };
    orderNumber: string;
  }) {
    if (!window.Razorpay) return toast.error("Payment SDK not loaded.");
    const rzp = new window.Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: data.razorpayOrder.amount,
      currency: data.razorpayOrder.currency,
      name: "Velorex Fashion",
      description: data.orderNumber,
      order_id: data.razorpayOrder.id,
      prefill: { name: form.fullName, email: form.email, contact: form.phone },
      theme: { color: "#D4AF37" },
      handler: async (response: Record<string, string>) => {
        const verify = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...response, orderNumber: data.orderNumber }),
        });
        if (verify.ok) {
          clear();
          router.push(`/checkout/success?order=${data.orderNumber}`);
        } else {
          toast.error("Payment verification failed.");
        }
      },
    });
    rzp.open();
  }

  if (items.length === 0) {
    return (
      <div className="container-px mx-auto max-w-[1440px] pt-36 text-center">
        <p className="text-muted-foreground">Your bag is empty.</p>
      </div>
    );
  }

  return (
    <div className="container-px mx-auto max-w-[1440px] pb-24 pt-28 md:pt-36">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <h1 className="display-heading mb-10 text-4xl md:text-5xl">Checkout</h1>

      <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-5 font-display text-lg font-semibold">Shipping Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={form.fullName} onChange={(v) => update("fullName", v)} />
              <Field label="Email" type="email" value={form.email} onChange={(v) => update("email", v)} />
              <Field label="Phone" value={form.phone} onChange={(v) => update("phone", v)} />
              <Field label="Postal code" value={form.postalCode} onChange={(v) => update("postalCode", v)} />
              <div className="sm:col-span-2">
                <Field label="Address line 1" value={form.line1} onChange={(v) => update("line1", v)} />
              </div>
              <div className="sm:col-span-2">
                <Field label="Address line 2 (optional)" value={form.line2} onChange={(v) => update("line2", v)} />
              </div>
              <Field label="City" value={form.city} onChange={(v) => update("city", v)} />
              <Field label="State" value={form.state} onChange={(v) => update("state", v)} />
            </div>
          </section>

          <section>
            <h2 className="mb-5 font-display text-lg font-semibold">Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <PaymentOption
                active={method === "RAZORPAY"}
                onClick={() => setMethod("RAZORPAY")}
                title="Razorpay"
                desc="UPI, cards, netbanking (INR)"
              />
              <PaymentOption
                active={method === "STRIPE"}
                onClick={() => setMethod("STRIPE")}
                title="Stripe"
                desc="International cards"
              />
            </div>
          </section>
        </div>

        <div className="h-fit rounded-lg border border-white/10 bg-card/40 p-6">
          <h2 className="font-display text-lg font-semibold">Order Review</h2>
          <div className="mt-5 space-y-3">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {i.name} × {i.quantity}
                </span>
                <span>{formatPrice(i.unitPrice * i.quantity)}</span>
              </div>
            ))}
          </div>
          <Separator className="my-5" />
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>{totals.shippingTotal === 0 ? "Free" : formatPrice(totals.shippingTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Tax</dt>
              <dd>{formatPrice(totals.taxTotal)}</dd>
            </div>
          </dl>
          <Separator className="my-5" />
          <div className="flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(totals.total)}</span>
          </div>
          <Button onClick={placeOrder} variant="gold" size="lg" className="mt-6 w-full" disabled={loading}>
            {loading ? "Processing…" : `Pay ${formatPrice(totals.total)}`}
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Secured by 256-bit encryption
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function PaymentOption({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border p-4 text-left transition-colors",
        active ? "border-gold bg-gold/5" : "border-white/15 hover:border-gold/40"
      )}
    >
      <p className="font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </button>
  );
}
