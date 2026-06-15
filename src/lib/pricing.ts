import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FLAT_RATE,
  TAX_RATE,
} from "@/lib/constants";
import type { CouponType } from "@prisma/client";

export interface CartLine {
  unitPrice: number;
  quantity: number;
}

export interface CouponLike {
  type: CouponType;
  value: number;
  minSubtotal: number;
  maxDiscount?: number | null;
}

export interface OrderTotals {
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  total: number;
  freeShippingApplied: boolean;
}

export function calcSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}

export function calcDiscount(
  subtotal: number,
  coupon?: CouponLike | null
): { discount: number; freeShipping: boolean } {
  if (!coupon || subtotal < coupon.minSubtotal) {
    return { discount: 0, freeShipping: false };
  }
  switch (coupon.type) {
    case "PERCENTAGE": {
      let d = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount) d = Math.min(d, coupon.maxDiscount);
      return { discount: d, freeShipping: false };
    }
    case "FIXED":
      return { discount: Math.min(coupon.value, subtotal), freeShipping: false };
    case "FREE_SHIPPING":
      return { discount: 0, freeShipping: true };
    default:
      return { discount: 0, freeShipping: false };
  }
}

export function computeOrderTotals(
  lines: CartLine[],
  coupon?: CouponLike | null
): OrderTotals {
  const subtotal = calcSubtotal(lines);
  const { discount, freeShipping } = calcDiscount(subtotal, coupon);
  const discounted = Math.max(0, subtotal - discount);

  const qualifiesFree =
    freeShipping || discounted >= FREE_SHIPPING_THRESHOLD || discounted === 0;
  const shippingTotal = qualifiesFree ? 0 : SHIPPING_FLAT_RATE;

  const taxTotal = Math.round(discounted * TAX_RATE);
  const total = discounted + shippingTotal + taxTotal;

  return {
    subtotal,
    discountTotal: discount,
    shippingTotal,
    taxTotal,
    total,
    freeShippingApplied: qualifiesFree,
  };
}
