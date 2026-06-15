import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  // Use the account's default API version to avoid pinning to a literal that
  // may not match the installed stripe-node types.
  typescript: true,
  appInfo: { name: "Velorex Fashion" },
});

/**
 * Create a Stripe Checkout Session for an order.
 */
export async function createStripeCheckout(params: {
  orderNumber: string;
  amount: number; // minor units
  currency: string;
  email: string;
  successUrl: string;
  cancelUrl: string;
}) {
  return stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.email,
    line_items: [
      {
        price_data: {
          currency: params.currency.toLowerCase(),
          product_data: { name: `Velorex Fashion — ${params.orderNumber}` },
          unit_amount: params.amount,
        },
        quantity: 1,
      },
    ],
    metadata: { orderNumber: params.orderNumber },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  });
}

export function verifyStripeWebhook(payload: string, signature: string) {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET ?? ""
  );
}
