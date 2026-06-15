# Architecture — Velorex Fashion

## Overview

A modular Next.js 15 App Router monolith with clear separation between the
**storefront**, **admin**, and **API** surfaces, backed by PostgreSQL via Prisma.

```
┌───────────────────────────────────────────────────────────────┐
│                        Next.js 15 (App Router)                 │
│                                                                │
│  (storefront)        (auth)          /admin        /api        │
│  ─ RSC pages         ─ Clerk         ─ RBAC        ─ handlers  │
│  ─ Zustand (client)  components      guarded       (webhooks,  │
│                                                     checkout)   │
└───────────────┬───────────────┬───────────────┬───────────────┘
                │               │               │
          ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────────────┐
          │  Prisma   │   │  Clerk    │   │ Stripe · Razorpay │
          │ Postgres  │   │  Auth     │   │ Cloudinary·Resend │
          └───────────┘   └───────────┘   └───────────────────┘
```

## Route groups

- **`(storefront)`** — shares a navbar/footer layout. Server components fetch via
  `src/lib/queries/*`, which wrap Prisma calls in a `safe()` helper that falls
  back to sample data when the DB is unavailable. This keeps the UI renderable
  during initial setup.
- **`(auth)`** — Clerk-hosted `<SignIn>` / `<SignUp>` with catch-all routes.
- **`admin`** — separate sidebar layout, gated by a DB-backed `isAdmin()` check
  plus middleware role check.
- **`api`** — route handlers for mutations and third-party callbacks.

## Data layer

`prisma/schema.prisma` defines 17+ models. Key decisions:

- **Money as integers** (minor units / paise) everywhere — no float drift.
- **Variant-level inventory** via a dedicated `Inventory` model with `reserved`.
- **Order snapshots** — `OrderItem` denormalizes product name/price/image so
  historical orders are immutable even if catalog data changes.
- **Print-on-Demand** — `PrintArea` (normalized print regions as JSON),
  `CustomDesign` (full editor document as JSON), `DesignFile` (Cloudinary assets).
- **Auditability** — `AuditLog` records admin mutations.
- Indexed on all common query paths (slugs, status, foreign keys, timestamps).

## State management

- **Cart** (`lib/store/cart-store.ts`) — Zustand + `persist` (localStorage).
  Survives refresh; merges on checkout.
- **Design editor** (`lib/store/design-store.ts`) — Zustand document model with
  layers (text/image), placements, normalized 0..1 coordinates so designs
  rasterize deterministically at any size.

## Pricing engine

`lib/pricing.ts` is a pure, testable module: subtotal → coupon discount →
free-shipping logic → tax → total. Reused by both the cart UI and the server-side
checkout so client and server always agree.

## Payments flow

1. Client `POST /api/checkout` → server re-prices, validates coupon, creates
   `Order` + `Payment(PENDING)`, then creates a provider order.
2. **Razorpay:** returns an order id → client opens the Razorpay modal →
   `POST /api/checkout/verify` validates the HMAC signature → `Payment(PAID)`.
3. **Stripe:** returns a Checkout Session URL → redirect → `checkout.session.completed`
   webhook marks `Payment(PAID)`.
4. Webhooks (`/api/webhooks/*`) are the source of truth for final payment state.

## Security

- **RBAC:** `CUSTOMER | STAFF | ADMIN`; `requireUser` / `requireAdmin` helpers;
  middleware protects `/dashboard`, `/checkout`, `/admin`.
- **Validation:** Zod schemas (`lib/validations.ts`) on every mutation input.
- **Rate limiting:** `lib/rate-limit.ts` (in-memory sliding window; swap for
  Upstash Redis in multi-instance production).
- **Uploads:** MIME + size validation before Cloudinary, auth-gated.
- **Headers:** CSP-adjacent hardening in `next.config.ts`.
- **Webhook signatures** verified for Clerk (svix), Stripe, and Razorpay.

## Performance & SEO

- React Server Components by default; client components only where interactive.
- `next/image` with AVIF/WebP and remote allowlist.
- Route-level `revalidate` for catalog pages.
- Dynamic metadata + JSON-LD product structured data, `sitemap.ts`, `robots.ts`.

## Extending

- **New product type:** add to `ProductType` / POD constants, create a `PrintArea`.
- **New payment provider:** add a module under `lib/payments/`, branch in
  `/api/checkout`, add a webhook handler.
- **Background jobs (production):** move email/rasterization to a queue
  (e.g. Inngest / QStash) triggered from webhooks.
