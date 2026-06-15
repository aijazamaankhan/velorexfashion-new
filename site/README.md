# Velorex Fashion — Static Storefront

A complete, dependency-free storefront in **HTML + CSS + JavaScript**. No build
step, no framework — open `index.html` or drop the folder on any static host.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Shop (filters/sort/search) | `shop.html` |
| Product detail | `product.html?slug=…` |
| Collections | `collections.html` |
| Print-on-Demand Studio | `studio.html` |
| Cart | `cart.html` |
| Checkout success | `success.html` |
| Wishlist | `wishlist.html` |
| Account | `account.html` |
| About | `about.html` |
| Contact | `contact.html` |
| FAQ | `faq.html` |
| Shipping & Returns | `shipping.html` |
| Size Guide | `size-guide.html` |
| Track Order | `track-order.html` |
| Privacy / Terms / Refunds | `privacy.html` · `terms.html` · `refund-policy.html` |
| 404 | `404.html` |

## What's dynamic (client-side JS)

- **Cart** and **Wishlist** persist via `localStorage` (badge updates everywhere).
- **Shop** filters, sort and search render live from `js/data.js`.
- **Studio** is a real canvas editor (drag/resize/rotate, image upload) over live
  **Qikink** product mockups.
- **Coupons** in cart: `WELCOME10`, `FREESHIP`, `VELOREX500`.
- Shared **navbar/footer**, favicon and theme-color are injected by `js/main.js`.

## Structure

```
site/
  *.html                 # all pages
  css/styles.css         # design system (dark navy + orange, serif display)
  js/
    data.js              # product catalog (incl. your Qikink products)
    main.js              # nav, footer, cart, wishlist, toasts, helpers
    studio.js            # print-on-demand editor
  favicon.svg  manifest.webmanifest  robots.txt  sitemap.xml
  netlify.toml  vercel.json
```

## Run locally

Just open `index.html` in a browser. Or serve the folder:

```bash
npx serve site        # or: python -m http.server 8000 (run inside site/)
```

## Deploy (pick one)

- **Netlify** — drag the `site/` folder into the Netlify dashboard, or connect
  the repo with publish directory `site` (`netlify.toml` included).
- **Vercel** — import the repo, set root directory to `site` (`vercel.json` included).
- **GitHub Pages** — push and serve the `site/` folder.
- **Any static host / S3 / Cloudflare Pages** — upload the `site/` contents.

> Needs internet for Google Fonts + product images (Unsplash & Qikink CDN).
> To go fully offline, download those images into an `assets/` folder and update
> the URLs in `js/data.js`.

## Notes

This static build is the **storefront**. Real auth, payments, database and the
Qikink fulfilment API live in the separate **Next.js app** at the repo root
(see top-level `README.md` and `docs/`).
