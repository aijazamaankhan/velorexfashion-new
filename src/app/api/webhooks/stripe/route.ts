import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyStripeWebhook } from "@/lib/payments/stripe";
import { sendOrderConfirmation } from "@/lib/email";
import { fulfillWithQikink } from "@/lib/fulfillment";
import { formatPrice } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature") ?? "";

  let event;
  try {
    event = verifyStripeWebhook(body, sig);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as {
        metadata?: { orderNumber?: string };
        payment_intent?: string;
      };
      const orderNumber = session.metadata?.orderNumber;
      if (orderNumber) {
        const order = await prisma.order.update({
          where: { orderNumber },
          data: {
            status: "PROCESSING",
            payment: {
              update: {
                status: "PAID",
                providerPayId: session.payment_intent as string,
              },
            },
          },
        });
        await sendOrderConfirmation({
          to: order.email,
          orderNumber,
          total: formatPrice(order.total, order.currency),
        }).catch(() => {});
        await fulfillWithQikink(order.id).catch((e) =>
          console.error("[qikink fulfil]", e)
        );
      }
    }
  } catch (err) {
    console.error("[stripe webhook]", err);
  }

  return NextResponse.json({ received: true });
}
