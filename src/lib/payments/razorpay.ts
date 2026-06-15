import Razorpay from "razorpay";
import crypto from "crypto";

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID ?? "",
  key_secret: process.env.RAZORPAY_KEY_SECRET ?? "",
});

/** Create a Razorpay order (amount in minor units). */
export async function createRazorpayOrder(params: {
  amount: number;
  currency: string;
  orderNumber: string;
}) {
  return razorpay.orders.create({
    amount: params.amount,
    currency: params.currency,
    receipt: params.orderNumber,
    notes: { orderNumber: params.orderNumber },
  });
}

/** Verify the client-side payment signature after checkout. */
export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET ?? "")
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(params.signature ?? "");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Verify a Razorpay webhook payload. */
export function verifyRazorpayWebhook(body: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET ?? "")
    .update(body)
    .digest("hex");
  return expected === signature;
}
