import { prisma } from "@/lib/prisma";
import type { CouponLike } from "@/lib/pricing";

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ ok: boolean; error?: string; coupon?: CouponLike }> {
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "Invalid coupon code." };
  }
  if (coupon.startsAt && coupon.startsAt > new Date()) {
    return { ok: false, error: "Coupon is not active yet." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { ok: false, error: "Coupon has expired." };
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { ok: false, error: "Coupon usage limit reached." };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      error: `Minimum order of ₹${(coupon.minSubtotal / 100).toFixed(0)} required.`,
    };
  }

  return {
    ok: true,
    coupon: {
      type: coupon.type,
      value: coupon.value,
      minSubtotal: coupon.minSubtotal,
      maxDiscount: coupon.maxDiscount,
    },
  };
}
