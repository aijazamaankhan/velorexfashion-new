import { prisma } from "@/lib/prisma";
import {
  qikinkEnabled,
  createQikinkOrder,
  type QikinkLineItem,
  type QikinkOrderInput,
} from "@/lib/qikink";
import type { DesignDocument, DesignLayer } from "@/types";

const PLACEMENT_SKU: Record<string, "fr" | "bk" | "sl" | "sr"> = {
  FRONT: "fr",
  BACK: "bk",
  LEFT_SLEEVE: "sl",
  RIGHT_SLEEVE: "sr",
};

const DEFAULT_PRINT_TYPE_ID = Number(process.env.QIKINK_DEFAULT_PRINT_TYPE_ID ?? 1); // 1 = DTG/DTF

/**
 * Create a Qikink fulfilment order for a paid order. Idempotent: skips if the
 * order already has a qikinkOrderId. Safe to call from webhooks.
 */
export async function fulfillWithQikink(orderId: string): Promise<{
  ok: boolean;
  skipped?: string;
  qikinkOrderId?: string;
}> {
  if (!qikinkEnabled) return { ok: false, skipped: "qikink-disabled" };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          variant: { include: { product: true } },
          design: { include: { files: true } },
        },
      },
    },
  });

  if (!order) return { ok: false, skipped: "order-not-found" };
  if (order.qikinkOrderId) return { ok: true, skipped: "already-fulfilled", qikinkOrderId: order.qikinkOrderId };
  if (!order.shipName || !order.shipLine1) return { ok: false, skipped: "missing-address" };

  const lineItems: QikinkLineItem[] = [];

  for (const item of order.items) {
    // Ready-made: use the mapped Qikink SKU from "My Products".
    if (item.variant?.qikinkSku) {
      lineItems.push({
        search_from_my_products: 1,
        sku: item.variant.qikinkSku,
        quantity: String(item.quantity),
        price: String(Math.round(item.unitPrice / 100)),
      });
      continue;
    }

    // Custom print-on-demand: send the design with placement + artwork links.
    if (item.design) {
      const doc = item.design.document as unknown as DesignDocument | null;
      const designs = (item.design.files ?? []).map((f) => {
        const layer = doc?.layers?.find(
          (l: DesignLayer) => l.placement === f.placement
        );
        return {
          design_code: item.design!.id,
          width_inches: layer ? (layer.width * 12).toFixed(2) : "8.00",
          height_inches: layer ? (layer.height * 14).toFixed(2) : "10.00",
          placement_sku: PLACEMENT_SKU[f.placement] ?? "fr",
          design_link: f.url,
          mockup_link: item.design!.previewUrl ?? undefined,
        };
      });

      lineItems.push({
        search_from_my_products: 0,
        sku: item.variant?.sku ?? `CUSTOM-${item.id}`,
        quantity: String(item.quantity),
        price: String(Math.round(item.unitPrice / 100)),
        print_type_id: DEFAULT_PRINT_TYPE_ID,
        designs: designs.length ? designs : undefined,
      });
    }
  }

  if (!lineItems.length) return { ok: false, skipped: "no-fulfillable-items" };

  const [firstName, ...rest] = (order.shipName ?? "").split(" ");
  const payload: QikinkOrderInput = {
    order_number: order.orderNumber,
    qikink_shipping: "1",
    gateway: "PREPAID",
    total_order_value: String(Math.round(order.total / 100)),
    line_items: lineItems,
    shipping_address: {
      first_name: firstName || order.shipName || "Customer",
      last_name: rest.join(" "),
      address1: order.shipLine1!,
      address2: order.shipLine2 ?? undefined,
      phone: order.shipPhone ?? "",
      email: order.email,
      city: order.shipCity ?? "",
      zip: order.shipZip ?? "",
      province: order.shipState ?? "",
      country_code: order.shipCountry ?? "IN",
    },
  };

  const result = await createQikinkOrder(payload);
  const qikinkOrderId = result.order_id ? String(result.order_id) : undefined;

  await prisma.order.update({
    where: { id: orderId },
    data: {
      qikinkOrderId,
      qikinkStatus: result.status ?? "submitted",
      fulfillmentStatus: "IN_PRODUCTION",
    },
  });

  await prisma.auditLog.create({
    data: {
      action: "order.qikink.fulfill",
      entityType: "Order",
      entityId: orderId,
      metadata: { qikinkOrderId: qikinkOrderId ?? null },
    },
  });

  return { ok: true, qikinkOrderId };
}
