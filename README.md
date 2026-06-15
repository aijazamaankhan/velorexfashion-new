# VELOREX FASHION

> **Wear The Culture** — Premium Apparel • Print On Demand • Limited Drops

A production-ready, enterprise-grade ecommerce platform for **Velorex Fashion**, the apparel brand of the Velorex creative ecosystem (Design · Music · Fashion). Built with Next.js 15 App Router, a luxury dark streetwear design system, a full Print-on-Demand studio, dual payment gateways, and a complete admin suite.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)

---

## ✨ Features

### Storefront
- **Homepage** — cinematic hero, featured collections (bento grid), new arrivals, best sellers, ecosystem showcase, featured products, limited drops, newsletter.
- **Shop** — product grid, search, category/color/size/price filters, sort, URL-driven state.
- **Product page** — image gallery with hover-zoom, color & size variants, stock status, add-to-cart / buy-now, wishlist, reviews, related products, JSON-LD structured data.
- **Collections** — Signature, Design, Music, Limited Drops, Creator.
- **Cart** — quantity management, promo codes, shipping estimate, live order summary (persisted via Zustand).
- **Checkout** — address capture, Razorpay & Stripe, order review, confirmation.
- **User dashboard** — profile, orders, wishlist, addresses, saved designs, notifications, account settings (Clerk).

### Print-on-Demand Studio
- Product selection (T-Shirt, Hoodie, Sweatshirt, Tote), garment colors.
- Add text (font, size, color), upload PNG/JPG/SVG artwork.
- Drag to position, resize & rotate, front/back/sleeve placements.
- Real-time live preview, layer management, save design, add to cart with design metadata.

### Admin Panel (`/admin`)
- Dashboard with revenue, orders, products, customers & conversion metrics.
- Product, order (with status flow), customer, and coupon management.
- Print-on-demand & content management surfaces.

### Platform
- **Auth:** Clerk (with webhook → DB sync, role-based access).
- **Payments:** Razorpay + Stripe (orders, signature verification, webhooks).
- **Storage:** Cloudinary (secure, validated uploads).
- **Email:** Resend (order confirmations).
- **Security:** RBAC, input validation (Zod), rate limiting, secure uploads, hardened headers.
- **SEO:** dynamic metadata, Open Graph, JSON-LD, sitemap, robots.
- **Performance:** server components, image optimization, caching/revalidation, lazy loading.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env      # then fill in real values

# 3. Set up the database
npm run db:push           # or: npm run db:migrate
npm run db:seed           # loads categories, collections, products, coupons

# 4. Run
npm run dev               # http://localhost:3000
```

> **Note on Node:** Next.js 15 requires **Node ≥ 18.18**. If you're on an older 18.x, upgrade (e.g. `nvm install 20`).

> **Works before the DB is connected:** queries gracefully fall back to sample data so you can preview the UI immediately. Real data always takes precedence once Postgres is wired up.

See **[SETUP.md](./SETUP.md)** for the full provider-by-provider walkthrough and **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** for the system design.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/Radix primitives |
| Animation | Framer Motion |
| State | Zustand (cart, design editor) |
| Database | PostgreSQL + Prisma ORM |
| Auth | Clerk |
| Payments | Razorpay, Stripe |
| Storage | Cloudinary |
| Email | Resend |
| Validation | Zod |
| Deployment | Vercel |

---

## 📁 Project Structure

```
prisma/
  schema.prisma          # full data model (17+ models)
  seed.ts                # demo catalog + coupons
src/
  app/
    (storefront)/        # public store (navbar + footer layout)
      page.tsx           # homepage
      shop/ products/ collections/ cart/ checkout/ studio/ dashboard/ about/
    (auth)/              # Clerk sign-in / sign-up
    admin/               # admin suite (sidebar layout)
    api/                 # route handlers (checkout, webhooks, uploads, …)
    sitemap.ts robots.ts globals.css layout.tsx
  components/            # ui/ home/ product/ shop/ studio/ admin/ layout/ marketing/
  lib/                   # prisma, auth, pricing, coupons, payments/, queries/, store/
  types/                 # shared TS types
middleware.ts            # Clerk route protection (dashboard, checkout, admin)
```

---

## 🔑 Environment Variables

All variables are documented in [`.env.example`](./.env.example): app URL, `DATABASE_URL`, Clerk, Stripe, Razorpay, Cloudinary, Resend, and `ADMIN_EMAILS` (comma-separated emails auto-granted the ADMIN role).

---

## 📜 Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run db:push` | Push schema to DB (no migration history) |
| `npm run db:migrate` | Create & apply a migration |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run typecheck` | TypeScript no-emit check |
| `npm run lint` | ESLint |

---

## 🛡 License

Proprietary — © Velorex. All rights reserved.
