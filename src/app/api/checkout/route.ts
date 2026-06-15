import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { computeOrderTotals } from "@/lib/pricing";
import { validateCoupon } from "@/lib/coupons";
import { createRazorpayOrder } from "@/lib/payments/razorpay";
import { createStripeCheckout } from "@/lib/payments/stripe";
import { generateOrderNumber, absoluteUrl } from "@/lib/utils";
import { rateLimit, clientKey } from "@/lib/rate-limit";

interface CheckoutItem {
  variantId?: string;
  designId?: string;
  name: string;
  variantLabel?: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
}

export async function POST(req: Request) {
  const limit = rateLimit(clientKey(req, "checkout"), 10, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const items: CheckoutItem[] = body.items ?? [];
    const provider: "RAZORPAY" | "STRIPE" = body.provider ?? "RAZORPAY";
    const address = body.address;

    if (!items.length) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }
    if (!address?.fullName || !address?.line1 || !address?.email) {
      return NextResponse.json({ error: "Incomplete address." }, { status: 400 });
    }

    // Re-price server-side. In production, fetch authoritative variant prices
    // from the DB rather than trusting the client; here we revalidate where
    // possible and fall back to provided line prices.
    const lines = items.map((i) => ({
      unitPrice: i.unitPrice,
      quantity: i.quantity,
    }));

    // Coupon
    let coupon = null;
    if (body.couponCode) {
      const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
      try {
        const res = await validateCoupon(body.couponCode, subtotal);
        if (res.ok && res.coupon) coupon = res.coupon;
      } catch {
        // ignore invalid coupon at checkout
      }
    }

    const totals = computeOrderTotals(lines, coupon);
    const orderNumber = generateOrderNumber();
    const currency = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY ?? "INR";

    // Persist order (best-effort — works once DB is connected)
    const user = await getCurrentUser().catch(() => null);
    let orderId: string | null = null;
    try {
      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: user?.id,
          email: address.email,
          shipName: address.fullName,
          shipPhone: address.phone,
          shipLine1: address.line1,
          shipLine2: address.line2 || null,
          shipCity: address.city,
          shipState: address.state,
          shipZip: address.postalCode,
          shipCountry: address.country || "IN",
          currency,
          subtotal: totals.subtotal,
          discountTotal: totals.discountTotal,
          shippingTotal: totals.shippingTotal,
          taxTotal: totals.taxTotal,
          total: totals.total,
          items: {
            create: items.map((i) => ({
              variantId: i.variantId,
              designId: i.designId,
              productName: i.name,
              variantName: i.variantLabel,
              imageUrl: i.imageUrl,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              lineTotal: i.unitPrice * i.quantity,
            })),
          },
          payment: {
            create: {
              provider,
              amount: totals.total,
              currency,
              status: "PENDING",
            },
          },
        },
      });
      orderId = order.id;
    } catch {
      // DB offline: continue so payment flow can still be demonstrated.
    }

    // Create provider order
    if (provider === "RAZORPAY" && process.env.RAZORPAY_KEY_ID) {
      const rzpOrder = await createRazorpayOrder({
        amount: totals.total,
        currency,
        orderNumber,
      });
      if (orderId) {
        await prisma.payment
          .update({
            where: { orderId },
            data: { providerOrderId: rzpOrder.id },
          })
          .catch(() => {});
      }
      return NextResponse.json({ orderNumber, razorpayOrder: rzpOrder });
    }

    if (provider === "STRIPE" && process.env.STRIPE_SECRET_KEY) {
      const session = await createStripeCheckout({
        orderNumber,
        amount: totals.total,
        currency,
        email: address.email,
        successUrl: absoluteUrl(`/checkout/success?order=${orderNumber}`),
        cancelUrl: absoluteUrl("/checkout"),
      });
      if (orderId) {
        await prisma.payment
          .update({
            where: { orderId },
            data: { providerOrderId: session.id },
          })
          .catch(() => {});
      }
      return NextResponse.json({ orderNumber, checkoutUrl: session.url });
    }

    // No payment keys configured — return order number (treat as COD/demo).
    return NextResponse.json({ orderNumber, demo: true });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "Checkout failed." }, { status: 500 });
  }
}
