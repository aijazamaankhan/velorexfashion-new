import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";
import { sendOrderConfirmation } from "@/lib/email";
import { fulfillWithQikink } from "@/lib/fulfillment";
import { formatPrice } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderNumber,
    } = await req.json();

    const valid = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
    }

    // Mark paid
    try {
      const order = await prisma.order.update({
        where: { orderNumber },
        data: {
          status: "PROCESSING",
          payment: {
            update: {
              status: "PAID",
              providerPayId: razorpay_payment_id,
              signature: razorpay_signature,
            },
          },
        },
        include: { payment: true },
      });

      await sendOrderConfirmation({
        to: order.email,
        orderNumber,
        total: formatPrice(order.total, order.currency),
      }).catch(() => {});

      // Submit to Qikink for print-on-demand fulfilment (no-op if not configured).
      await fulfillWithQikink(order.id).catch((e) =>
        console.error("[qikink fulfil]", e)
      );
    } catch {
      // DB/email offline — signature already verified, allow success.
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
