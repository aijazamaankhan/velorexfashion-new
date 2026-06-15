import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { couponAdminSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin();
    const data = couponAdminSchema.parse(await req.json());

    const coupon = await prisma.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        type: data.type,
        value: data.value,
        minSubtotal: data.minSubtotal,
        maxDiscount: data.maxDiscount,
        usageLimit: data.usageLimit,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: "coupon.create",
        entityType: "Coupon",
        entityId: coupon.id,
      },
    });

    return NextResponse.json({ coupon });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") {
      return NextResponse.json({ error: msg }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not create coupon." }, { status: 400 });
  }
}
