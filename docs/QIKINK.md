# Qikink Print-on-Demand Integration

This connects Velorex Fashion to **Qikink** so paid orders are automatically sent
to Qikink for printing & shipping — the "push to *your own* store" model, using
Qikink's Custom API instead of the Shopify/WooCommerce plugins.

> Docs: https://documenter.getpostman.com/view/26157218/2sB3QKqpma
> Base URLs — Live `https://api.qikink.com` · Sandbox `https://sandbox.qikink.com`

---

## 1. Get API credentials

1. Log in to **dashboard.qikink.com**.
2. Go to **Integration → Custom API** and request access.
3. Copy your **ClientId** and **client_secret**.
4. Put them in `.env`:

```env
QIKINK_BASE_URL="https://sandbox.qikink.com"   # use https://api.qikink.com in production
QIKINK_CLIENT_ID="your_client_id"
QIKINK_CLIENT_SECRET="your_client_secret"
QIKINK_DEFAULT_PRINT_TYPE_ID="1"
```

If these are blank, the integration is simply disabled (orders still work, they
just aren't auto-submitted).

---

## 2. Map your products to Qikink SKUs

Two kinds of products are supported:

### A. Ready-made (from your Qikink "My Products")
Set the **`qikinkSku`** on each `ProductVariant` to the matching Qikink SKU.
At checkout these are sent with `search_from_my_products: 1`.

```ts
await prisma.productVariant.update({
  where: { id: variantId },
  data: { qikinkSku: "MN-HSO-2055-BLK-S" },
});
```

(Optionally store the Qikink product id on the `Product.qikinkProductId` field.)

### B. Custom print-on-demand (Studio designs)
Custom designs are sent with `search_from_my_products: 0`, including each
`DesignFile` as artwork with its placement (`fr`/`bk`/`sl`/`sr`), dimensions and
the Cloudinary `design_link`. No SKU mapping needed.

---

## 3. How fulfilment fires

When a payment is confirmed, `fulfillWithQikink(orderId)` runs from:

- `POST /api/checkout/verify` (Razorpay client verification)
- `POST /api/webhooks/stripe` (`checkout.session.completed`)
- `POST /api/webhooks/razorpay` (`payment.captured`)

It is **idempotent** — if an order already has a `qikinkOrderId` it won't be sent
twice. On success it stores `order.qikinkOrderId` + `qikinkStatus` and sets
`fulfillmentStatus = IN_PRODUCTION`, and writes an `AuditLog` row.

The shipping address is read from the order's snapshot fields
(`shipName`, `shipLine1`, …), captured at checkout.

---

## 4. Manual controls (admin)

| Action | Endpoint |
|---|---|
| (Re)submit an order to Qikink | `POST /api/admin/qikink/{orderId}` |
| Check Qikink status for an order | `GET /api/admin/qikink/{orderId}` |

Both require an ADMIN/STAFF session.

---

## 5. Going live

1. Switch `QIKINK_BASE_URL` to `https://api.qikink.com`.
2. Confirm exact line-item field names for your account against the Postman
   collection (print type ids, placement SKUs, add-ons) — these can vary by
   product. The mapper lives in `src/lib/fulfillment.ts`; the client in
   `src/lib/qikink.ts`.
3. Keep enough wallet balance in Qikink for fulfilment.
4. (Optional) Add a Qikink status webhook to update tracking on your orders.

---

## Files

| File | Purpose |
|---|---|
| `src/lib/qikink.ts` | API client: token auth, `createQikinkOrder`, `getQikinkOrder` |
| `src/lib/fulfillment.ts` | Maps a Velorex order → Qikink order payload and submits it |
| `src/app/api/admin/qikink/[orderId]/route.ts` | Manual submit / status check |
| `prisma/schema.prisma` | `Product.qikinkProductId`, `ProductVariant.qikinkSku`, `Order.qikinkOrderId`/`qikinkStatus` + address snapshot |
