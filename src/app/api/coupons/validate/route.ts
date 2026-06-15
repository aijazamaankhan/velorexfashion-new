import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/coupons";
import { rateLimit, clientKey } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const limit = rateLimit(clientKey(req, "coupon"), 30, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const { code, subtotal } = await req.json();
    if (!code || typeof subtotal !== "number") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const result = await validateCoupon(code, subtotal);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ coupon: result.coupon });
  } catch {
    return NextResponse.json({ error: "Could not validate coupon." }, { status: 500 });
  }
}
