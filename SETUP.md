# Setup Guide — Velorex Fashion

A step-by-step guide to wiring up every external service. Estimated time: ~30 minutes.

---

## 0. Prerequisites

- **Node ≥ 18.18** (Next.js 15 requirement) — `node -v`
- **PostgreSQL** database (local, or a hosted provider: Neon / Supabase / Vercel Postgres)
- Accounts: Clerk, Stripe, Razorpay, Cloudinary, Resend

---

## 1. Install & configure

```bash
npm install
cp .env.example .env
```

Fill in `.env` as you complete each section below.

---

## 2. Database (PostgreSQL + Prisma)

1. Create a database and copy its connection string.
2. Set `DATABASE_URL` (and `DIRECT_URL` — same value for local; the pooled vs direct distinction matters on Neon/Supabase).
3. Push the schema and seed:

```bash
npm run db:push
npm run db:seed
```

Inspect data anytime with `npm run db:studio`.

---

## 3. Clerk (Authentication)

1. Create an application at [dashboard.clerk.com](https://dashboard.clerk.com).
2. Copy the keys → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`.
3. Set sign-in/up URLs to `/sign-in` and `/sign-up` (already wired in `.env.example`).
4. **Webhook (keeps DB in sync):** add an endpoint `https://YOUR_DOMAIN/api/webhooks/clerk`, subscribe to `user.created`, `user.updated`, `user.deleted`, and copy the signing secret → `CLERK_WEBHOOK_SECRET`.
5. **Admin access:** add admin emails to `ADMIN_EMAILS` (comma-separated). Those users get the `ADMIN` role on first sign-in.

---

## 4. Payments

### Razorpay (primary, INR)
1. Get keys from [dashboard.razorpay.com](https://dashboard.razorpay.com) → `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and the public `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
2. Webhook → `https://YOUR_DOMAIN/api/webhooks/razorpay`, events `payment.captured` & `payment.failed`, secret → `RAZORPAY_WEBHOOK_SECRET`.

### Stripe (international cards)
1. Keys from [dashboard.stripe.com](https://dashboard.stripe.com) → `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
2. Webhook → `https://YOUR_DOMAIN/api/webhooks/stripe`, event `checkout.session.completed`, secret → `STRIPE_WEBHOOK_SECRET`.
3. Local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

---

## 5. Cloudinary (Uploads)

1. From the console copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
2. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and (optionally) create an unsigned upload preset for client widgets.

---

## 6. Resend (Email)

1. Create an API key → `RESEND_API_KEY`.
2. Verify your sending domain and set `EMAIL_FROM`.

---

## 7. Run

```bash
npm run dev
```

- Storefront: http://localhost:3000
- Admin: http://localhost:3000/admin (sign in with an `ADMIN_EMAILS` account)
- Studio: http://localhost:3000/studio
- Health check: http://localhost:3000/api/health

---

## 8. Deploy to Vercel

1. Push to GitHub and import the repo in Vercel.
2. Add all `.env` variables in **Project → Settings → Environment Variables**.
3. The included `vercel.json` runs `prisma generate && prisma migrate deploy && next build`.
4. Set production webhook URLs in Clerk/Stripe/Razorpay to your Vercel domain.
5. Update `NEXT_PUBLIC_APP_URL` to the production URL.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| UI shows sample products | DB not connected/seeded — run `db:push` + `db:seed`. |
| `PrismaClientInitializationError` | Check `DATABASE_URL` and that Postgres is reachable. |
| Admin redirects to `/` | Your email isn't in `ADMIN_EMAILS`, or role not yet synced (sign out/in). |
| Razorpay modal doesn't open | Confirm `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set. |
| Build fails on Node 18.16 | Upgrade to Node ≥ 18.18. |
