import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhook } from "@/lib/payments/razorpay";
import { fulfillWithQikink } from "@/lib/fulfillment";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get("x-razorpay-signature") ?? "";

  if (!verifyRazorpayWebhook(body, sig)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(body) as {
      event: string;
      payload: { payment: { entity: { order_id: string; id: string } } };
    };

    if (event.event === "payment.captured") {
      const { order_id, id } = event.payload.payment.entity;
      const payment = await prisma.payment.findFirst({
        where: { providerOrderId: order_id },
        select: { orderId: true },
      });
      if (payment) {
        await prisma.payment.update({
          where: { orderId: payment.orderId },
          data: { status: "PAID", providerPayId: id },
        });
        await prisma.order.update({
          where: { id: payment.orderId },
          data: { status: "PROCESSING" },
        });
        await fulfillWithQikink(payment.orderId).catch((e) =>
          console.error("[qikink fulfil]", e)
        );
      }
    }

    if (event.event === "payment.failed") {
      const { order_id } = event.payload.payment.entity;
      await prisma.payment
        .updateMany({
          where: { providerOrderId: order_id },
          data: { status: "FAILED" },
        })
        .catch(() => {});
    }
  } catch (err) {
    console.error("[razorpay webhook]", err);
  }

  return NextResponse.json({ received: true });
}
