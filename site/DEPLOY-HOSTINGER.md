# Deploy Velorex Fashion to Hostinger

This is a pure static site (HTML/CSS/JS) — no Node, no database needed on the
server. You just upload the files into `public_html`.

> ⏱ ~10 minutes. Works on any Hostinger plan (Single, Premium, Business, Cloud).

---

## Option A — Upload the ZIP via hPanel (easiest)

1. Build / locate the zip: **`velorex-site.zip`** (in the project root — already
   created for you). It contains all the site files at the top level.
2. Log in to **Hostinger → hPanel**.
3. Open **Files → File Manager**.
4. Go into the **`public_html`** folder.
   - If there's a default `index.html` / `default.php` from Hostinger, delete it.
5. Click **Upload** (top-right) and upload `velorex-site.zip`.
6. Right-click the uploaded zip → **Extract** → extract into the current folder
   (`public_html`). You should now see `index.html`, `css/`, `js/`, etc. directly
   inside `public_html` (not inside a `site/` subfolder).
7. Delete the zip when done.
8. Visit your domain — the store is live. 🎉

> The included **`.htaccess`** automatically forces HTTPS, sets the custom 404,
> enables gzip + caching, and adds security headers. Make sure "Show hidden
> files" is ON in File Manager so you can see `.htaccess`.

---

## Option B — FTP (FileZilla)

1. hPanel → **Files → FTP Accounts** → note host, username, password (or create one).
2. In **FileZilla**, connect with those credentials (Host: `ftp.yourdomain.com`,
   Port 21).
3. On the server side, open **`public_html`**.
4. On the local side, open the **`site/`** folder, select **all its contents**
   (including the hidden `.htaccess`), and drag them into `public_html`.
5. Wait for upload to finish, then visit your domain.

> In FileZilla, enable hidden files via **Server → Force showing hidden files**
> so `.htaccess` uploads.

---

## After deploying

1. **SSL / HTTPS:** hPanel → **Security → SSL** — make sure SSL is active for your
   domain (free with Hostinger). The `.htaccess` already redirects HTTP→HTTPS.
2. **Update your domain in SEO files** (replace `velorex.fashion` with your real
   domain):
   - `robots.txt` → the `Sitemap:` line
   - `sitemap.xml` → every `<loc>` URL
3. **Custom domain:** if you bought the domain elsewhere, point its nameservers
   to Hostinger (hPanel shows them), or add an A record to your hosting IP.

---

## Notes & limits

- This is the **storefront only**. Cart, wishlist, account, orders and the admin
  panel run in the visitor's browser via `localStorage` — great for a real,
  browsable shop, but **not** multi-user and there's **no real payment capture**.
- The site loads **Google Fonts, Unsplash images and Qikink mockups** from their
  CDNs, so it needs internet (it will on any live host). To self-host images,
  download them into an `assets/` folder and update the URLs in `js/data.js`.
- For real payments, user accounts and server-side order/Qikink fulfilment, deploy
  the **Next.js app** (repo root) instead — that needs Node hosting (Hostinger
  VPS / Cloud, or Vercel) plus a PostgreSQL database.

---

## Re-deploying after changes

Just re-upload the changed files (or a fresh zip) into `public_html` and
overwrite. Because assets are long-cached, do a hard refresh (Ctrl+F5) or bump
filenames if you change `css`/`js` and don't see updates immediately.
