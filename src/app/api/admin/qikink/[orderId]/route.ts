import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { fulfillWithQikink } from "@/lib/fulfillment";
import { getQikinkOrder, qikinkEnabled } from "@/lib/qikink";
import { prisma } from "@/lib/prisma";

/** Manually (re)submit an order to Qikink for fulfilment. */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    await requireAdmin();
    if (!qikinkEnabled) {
      return NextResponse.json({ error: "Qikink not configured." }, { status: 400 });
    }
    const { orderId } = await params;
    const result = await fulfillWithQikink(orderId);
    return NextResponse.json(result);
  } catch (err) {
    const msg = (err as Error).message;
    const status = msg === "UNAUTHORIZED" || msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

/** Check the current Qikink status for an order. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    await requireAdmin();
    const { orderId } = await params;
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { qikinkOrderId: true },
    });
    if (!order?.qikinkOrderId) {
      return NextResponse.json({ error: "Not submitted to Qikink." }, { status: 404 });
    }
    const status = await getQikinkOrder(order.qikinkOrderId);
    return NextResponse.json({ status });
  } catch (err) {
    const msg = (err as Error).message;
    const code = msg === "UNAUTHORIZED" || msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status: code });
  }
}
