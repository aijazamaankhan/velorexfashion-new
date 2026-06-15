import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const VALID = [
  "PENDING",
  "PROCESSING",
  "PRINTING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const { status, trackingNumber, trackingUrl } = await req.json();

    if (status && !VALID.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const timestamps: Record<string, Date> = {};
    if (status === "SHIPPED") timestamps.shippedAt = new Date();
    if (status === "DELIVERED") timestamps.deliveredAt = new Date();
    if (status === "CANCELLED") timestamps.cancelledAt = new Date();

    const order = await prisma.order.update({
      where: { id },
      data: { status, trackingNumber, trackingUrl, ...timestamps },
    });

    await prisma.auditLog.create({
      data: {
        userId: admin.id,
        action: "order.status.update",
        entityType: "Order",
        entityId: id,
        metadata: { status },
      },
    });

    return NextResponse.json({ order });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") {
      return NextResponse.json({ error: msg }, { status: 403 });
    }
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
