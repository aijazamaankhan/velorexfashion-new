/* Velorex Fashion — shared client logic (vanilla JS, no build). */
(function () {
  const V = window.VELOREX;

  /* ---------- helpers ---------- */
  const inr = (paise) =>
    "₹" + Math.round(paise / 100).toLocaleString("en-IN");
  V.inr = inr;

  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => [...el.querySelectorAll(s)];
  V.qs = qs;
  V.qsa = qsa;
  V.getParam = (k) => new URLSearchParams(location.search).get(k);

  /* ---------- cart store (localStorage) ---------- */
  const CART_KEY = "velorex-cart";
  const Cart = {
    items() {
      try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
      catch { return []; }
    },
    save(items) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      Cart.updateBadge();
      document.dispatchEvent(new CustomEvent("cart:change"));
    },
    add(item) {
      const items = Cart.items();
      const existing = items.find((i) => i.id === item.id);
      if (existing) existing.qty += item.qty || 1;
      else items.push({ ...item, qty: item.qty || 1 });
      Cart.save(items);
    },
    remove(id) { Cart.save(Cart.items().filter((i) => i.id !== id)); },
    setQty(id, qty) {
      const items = Cart.items()
        .map((i) => (i.id === id ? { ...i, qty } : i))
        .filter((i) => i.qty > 0);
      Cart.save(items);
    },
    clear() { Cart.save([]); localStorage.removeItem("velorex-coupon"); },
    setCoupon(code) { if (code) localStorage.setItem("velorex-coupon", code); else localStorage.removeItem("velorex-coupon"); },
    couponCode() { return localStorage.getItem("velorex-coupon"); },
    count() { return Cart.items().reduce((n, i) => n + i.qty, 0); },
    subtotal() { return Cart.items().reduce((s, i) => s + i.price * i.qty, 0); },
    updateBadge() {
      const c = Cart.count();
      qsa(".cart-count").forEach((el) => {
        el.textContent = c;
        el.style.display = c > 0 ? "flex" : "none";
      });
    },
  };
  V.Cart = Cart;

  /* ---------- pricing ---------- */
  V.FREE_SHIPPING = 299900;
  V.SHIP_FLAT = 9900;
  V.TAX_RATE = 0.05;
  V.totals = function (subtotal, coupon) {
    let discount = 0, freeShip = false;
    if (coupon) {
      if (coupon.type === "PERCENT") discount = Math.min(Math.round(subtotal * coupon.value / 100), coupon.max || Infinity);
      else if (coupon.type === "FIXED") discount = Math.min(coupon.value, subtotal);
      else if (coupon.type === "FREESHIP") freeShip = true;
    }
    const after = Math.max(0, subtotal - discount);
    const shipping = (freeShip || after >= V.FREE_SHIPPING || after === 0) ? 0 : V.SHIP_FLAT;
    const tax = Math.round(after * V.TAX_RATE);
    return { subtotal, discount, shipping, tax, total: after + shipping + tax };
  };
  // Default coupons (admin-managed via the Coupons store below).
  V.defaultCoupons = [
    { code: "WELCOME10", type: "PERCENT", value: 10, max: 50000, label: "10% off", active: true },
    { code: "FREESHIP", type: "FREESHIP", value: 0, label: "Free shipping", active: true },
    { code: "VELOREX500", type: "FIXED", value: 50000, label: "₹500 off", active: true },
  ];
  V.Coupons = {
    all() {
      try { const c = JSON.parse(localStorage.getItem("velorex-coupons")); return Array.isArray(c) ? c : V.defaultCoupons; }
      catch { return V.defaultCoupons; }
    },
    save(list) { localStorage.setItem("velorex-coupons", JSON.stringify(list)); document.dispatchEvent(new CustomEvent("coupons:change")); },
  };
  V.getCoupon = function (code) {
    const c = V.Coupons.all().find((x) => x.code.toUpperCase() === String(code).toUpperCase());
    return c && c.active !== false ? c : null;
  };

  /* ---------- wishlist store (localStorage) ---------- */
  const WISH_KEY = "velorex-wishlist";
  const Wishlist = {
    ids() { try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch { return []; } },
    has(id) { return Wishlist.ids().includes(id); },
    toggle(id) {
      const ids = Wishlist.ids();
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      localStorage.setItem(WISH_KEY, JSON.stringify(next));
      document.dispatchEvent(new CustomEvent("wishlist:change"));
      return next.includes(id);
    },
    items() { const ids = Wishlist.ids(); return V.products.filter((p) => ids.includes(p.id)); },
  };
  V.Wishlist = Wishlist;

  /* ---------- account stores (localStorage) ---------- */
  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch { return fallback; }
  }
  function writeJSON(key, val, evt) {
    localStorage.setItem(key, JSON.stringify(val));
    if (evt) document.dispatchEvent(new CustomEvent(evt));
  }
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  // Profile
  V.Account = {
    get() { return readJSON("velorex-profile", { name: "", email: "", phone: "", currency: "INR", newsletter: true }); },
    save(p) { writeJSON("velorex-profile", { ...V.Account.get(), ...p }, "account:change"); },
    isSignedIn() { return !!V.Account.get().email; },
  };

  /* ---------- auth (demo, localStorage) ---------- */
  V.Auth = {
    users() { return readJSON("velorex-users", []); },
    current() {
      const id = localStorage.getItem("velorex-auth");
      return id ? V.Auth.users().find((u) => u.id === id) || null : null;
    },
    isSignedIn() { return !!localStorage.getItem("velorex-auth"); },
    register({ name, email, password }) {
      const users = V.Auth.users();
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
        throw new Error("An account with this email already exists.");
      const u = { id: uid("us"), name, email, password, createdAt: Date.now() };
      users.push(u);
      writeJSON("velorex-users", users);
      localStorage.setItem("velorex-auth", u.id);
      V.Account.save({ name, email });
      document.dispatchEvent(new CustomEvent("auth:change"));
      return u;
    },
    signIn({ email, password }) {
      const u = V.Auth.users().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
      if (!u) throw new Error("Invalid email or password.");
      localStorage.setItem("velorex-auth", u.id);
      V.Account.save({ name: u.name, email: u.email });
      document.dispatchEvent(new CustomEvent("auth:change"));
      return u;
    },
    signOut() { localStorage.removeItem("velorex-auth"); document.dispatchEvent(new CustomEvent("auth:change")); },
  };

  // Orders
  V.Orders = {
    all() { return readJSON("velorex-orders", []); },
    get(no) { return V.Orders.all().find((o) => o.orderNumber === no); },
    add(order) { const list = V.Orders.all(); list.unshift(order); writeJSON("velorex-orders", list, "orders:change"); return order; },
    setStatus(no, status) { writeJSON("velorex-orders", V.Orders.all().map((o) => (o.orderNumber === no ? { ...o, status } : o)), "orders:change"); },
  };

  // Addresses
  V.Addresses = {
    all() { return readJSON("velorex-addresses", []); },
    add(a) {
      const list = V.Addresses.all();
      a.id = uid("ad");
      if (a.isDefault || list.length === 0) { list.forEach((x) => (x.isDefault = false)); a.isDefault = true; }
      list.push(a); writeJSON("velorex-addresses", list, "addresses:change"); return a;
    },
    update(id, patch) {
      const list = V.Addresses.all().map((x) => (x.id === id ? { ...x, ...patch } : x));
      writeJSON("velorex-addresses", list, "addresses:change");
    },
    remove(id) {
      let list = V.Addresses.all().filter((x) => x.id !== id);
      if (list.length && !list.some((x) => x.isDefault)) list[0].isDefault = true;
      writeJSON("velorex-addresses", list, "addresses:change");
    },
    setDefault(id) {
      const list = V.Addresses.all().map((x) => ({ ...x, isDefault: x.id === id }));
      writeJSON("velorex-addresses", list, "addresses:change");
    },
    default() { return V.Addresses.all().find((x) => x.isDefault) || null; },
  };

  // Saved designs (from the Studio)
  V.Designs = {
    all() { return readJSON("velorex-designs", []); },
    add(d) { const list = V.Designs.all(); d.id = uid("ds"); d.savedAt = Date.now(); list.unshift(d); writeJSON("velorex-designs", list, "designs:change"); return d; },
    remove(id) { writeJSON("velorex-designs", V.Designs.all().filter((x) => x.id !== id), "designs:change"); },
  };

  // Notifications
  V.Notifications = {
    all() { return readJSON("velorex-notifications", null) ?? seedNotifs(); },
    add(n) { const list = V.Notifications.all(); list.unshift({ id: uid("nt"), time: Date.now(), read: false, ...n }); writeJSON("velorex-notifications", list, "notifications:change"); },
    markAllRead() { writeJSON("velorex-notifications", V.Notifications.all().map((n) => ({ ...n, read: true })), "notifications:change"); },
    unread() { return V.Notifications.all().filter((n) => !n.read).length; },
    clear() { writeJSON("velorex-notifications", [], "notifications:change"); },
  };
  function seedNotifs() {
    const seed = [{ id: uid("nt"), time: Date.now(), read: false, type: "system", title: "Welcome to Velorex", body: "Explore limited drops and design your own apparel in the Studio." }];
    localStorage.setItem("velorex-notifications", JSON.stringify(seed));
    return seed;
  }

  // Site settings (managed in admin → Website)
  V.defaultSettings = {
    storeName: "Velorex Fashion",
    announce: "Free shipping on orders over ₹2,999 · Limited drops live now",
    announceOn: true,
    heroTitle: "Wear The Culture",
    heroSub: "Premium Apparel • Print On Demand • Limited Drops",
    freeShipping: 299900,
    instagram: "#", twitter: "#", youtube: "#",
  };
  V.Settings = {
    get() { return { ...V.defaultSettings, ...readJSON("velorex-settings", {}) }; },
    save(patch) { writeJSON("velorex-settings", { ...V.Settings.get(), ...patch }, "settings:change"); },
    reset() { localStorage.removeItem("velorex-settings"); document.dispatchEvent(new CustomEvent("settings:change")); },
  };

  // Customers (admin-managed; seeded with demo records + the local profile)
  V.Customers = {
    all() {
      let list = readJSON("velorex-customers", null);
      if (!list) { list = seedCustomers(); writeJSON("velorex-customers", list); }
      return list;
    },
    save(list) { writeJSON("velorex-customers", list, "customers:change"); },
    update(id, patch) { V.Customers.save(V.Customers.all().map((c) => (c.id === id ? { ...c, ...patch } : c))); },
    remove(id) { V.Customers.save(V.Customers.all().filter((c) => c.id !== id)); },
  };
  function seedCustomers() {
    const day = 86400000, now = Date.now();
    return [
      { id: uid("cu"), name: "Aarav Sharma", email: "aarav@example.com", role: "CUSTOMER", banned: false, orders: 4, joined: now - 40 * day },
      { id: uid("cu"), name: "Diya Patel", email: "diya@example.com", role: "CUSTOMER", banned: false, orders: 2, joined: now - 22 * day },
      { id: uid("cu"), name: "Kabir Singh", email: "kabir@example.com", role: "CUSTOMER", banned: false, orders: 7, joined: now - 65 * day },
      { id: uid("cu"), name: "Mira Nair", email: "mira@example.com", role: "STAFF", banned: false, orders: 1, joined: now - 12 * day },
      { id: uid("cu"), name: "Rohan Mehta", email: "rohan@example.com", role: "CUSTOMER", banned: true, orders: 0, joined: now - 5 * day },
    ];
  }

  /* ---------- icons ---------- */
  const ICON = {
    search: '<svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    bag: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    user: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    menu: '<svg class="ic" viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h18"/></svg>',
    heart: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    arrow: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    insta: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg>',
    x: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 4l16 16M20 4 4 20"/></svg>',
    yt: '<svg class="ic" viewBox="0 0 24 24"><path d="M22 12s0-3.5-.4-5a2.7 2.7 0 0 0-1.9-1.9C18.2 4.7 12 4.7 12 4.7s-6.2 0-7.7.4A2.7 2.7 0 0 0 2.4 7C2 8.5 2 12 2 12s0 3.5.4 5a2.7 2.7 0 0 0 1.9 1.9c1.5.4 7.7.4 7.7.4s6.2 0 7.7-.4a2.7 2.7 0 0 0 1.9-1.9c.4-1.5.4-5 .4-5z"/><path d="m10 15 5-3-5-3z" fill="currentColor"/></svg>',
  };
  V.ICON = ICON;

  /* ---------- navbar + footer injection ---------- */
  const NAV_LINKS = [
    { label: "Shop", href: "shop.html" },
    { label: "Collections", href: "collections.html" },
    { label: "Customize", href: "studio.html" },
    { label: "Drops", href: "shop.html?collection=limited-drops" },
    { label: "About", href: "about.html" },
  ];

  function navbar() {
    const page = location.pathname.split("/").pop() || "index.html";
    const links = NAV_LINKS.map(
      (l) => `<a href="${l.href}" class="${l.href.startsWith(page) && page !== "index.html" ? "active" : ""}">${l.label}</a>`
    ).join("");
    return `
    <header class="nav" id="nav">
      <div class="container nav-inner">
        <button class="menu-btn" id="menuBtn" aria-label="Menu">${ICON.menu}</button>
        <a href="index.html" class="logo"><b>VELOREX</b><span>Fashion</span></a>
        <nav class="nav-links">${links}</nav>
        <div class="nav-actions">
          <a href="shop.html" class="icon" aria-label="Search">${ICON.search}</a>
          <a href="wishlist.html" class="icon" aria-label="Wishlist" style="display:inline-flex">${ICON.heart.replace('ic-sm','ic')}</a>
          <a href="${V.Auth.isSignedIn() ? "account.html" : "auth.html"}" class="icon" aria-label="Account">${ICON.user}</a>
          <a href="cart.html" class="icon" aria-label="Cart">${ICON.bag}<span class="cart-count">0</span></a>
        </div>
      </div>
      <div class="mobile-menu container" id="mobileMenu">${links}</div>
    </header>`;
  }

  function footer() {
    const eco = ["Velorex Design", "Velorex Music", "Velorex Fashion"];
    const shop = [["All Products","shop.html"],["Oversized Tees","shop.html?category=oversized-tshirts"],["Hoodies","shop.html?category=hoodies"],["Limited Drops","shop.html?collection=limited-drops"],["Customize","studio.html"]];
    const support = [["Shipping & Returns","shipping.html"],["Size Guide","size-guide.html"],["Track Order","track-order.html"],["FAQ","faq.html"],["Contact","contact.html"]];
    const li = (arr) => arr.map((x) => Array.isArray(x) ? `<li><a href="${x[1]}">${x[0]}</a></li>` : `<li><a href="#">${x}</a></li>`).join("");
    return `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <span class="display" style="font-size:26px;letter-spacing:0.2em">VELOREX</span>
            <p class="muted" style="max-width:340px;margin-top:14px;font-size:14px">Premium luxury streetwear from the Velorex creative ecosystem. Wear the culture.</p>
            <p class="eyebrow" style="margin-top:22px">Join the drop list</p>
            <form class="newsletter-form" onsubmit="VELOREX.subscribe(event)">
              <input class="input" type="email" placeholder="your@email.com" required>
              <button class="btn btn-gold" type="submit" style="height:48px;padding:0 16px">${ICON.arrow}</button>
            </form>
            <div class="socials">${ICON.insta}${ICON.x}${ICON.yt}</div>
          </div>
          <div><h4>Shop</h4><ul>${li(shop)}</ul></div>
          <div><h4>Support</h4><ul>${li(support)}</ul></div>
          <div><h4>Ecosystem</h4><ul>${li(eco)}</ul></div>
        </div>
        <div class="footer-bottom">
          <p>© ${new Date().getFullYear()} Velorex Fashion. All rights reserved.</p>
          <div style="display:flex;gap:24px"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="refund-policy.html">Refunds</a><a href="admin.html">Admin</a></div>
        </div>
      </div>
    </footer>`;
  }

  /* ---------- product card ---------- */
  V.productCard = function (p) {
    const discount = p.compareAt ? Math.round((p.compareAt - p.price) / p.compareAt * 100) : 0;
    const badges = [];
    if (p.tags.includes("limited")) badges.push('<span class="badge badge-gold">Limited</span>');
    if (p.tags.includes("qikink")) badges.push('<span class="badge badge-green">Print on Demand</span>');
    if (p.tags.includes("new")) badges.push('<span class="badge">New</span>');
    if (discount > 0) badges.push(`<span class="badge badge-red">-${discount}%</span>`);
    return `
    <article class="card reveal">
      <a href="product.html?slug=${p.slug}">
        <div class="thumb">
          <img src="${V.imgUrl(p.imgs[0])}" alt="${p.name}" loading="lazy">
          <div class="badges">${badges.join("")}</div>
          <button class="wish${Wishlist.has(p.id) ? " active" : ""}" aria-label="Wishlist" onclick="event.preventDefault();const on=VELOREX.Wishlist.toggle('${p.id}');this.classList.toggle('active',on);VELOREX.toast(on?'Added to wishlist':'Removed from wishlist')">${ICON.heart}</button>
        </div>
        <div class="info">
          <h3>${p.name}</h3>
          <div class="price"><span class="now">${inr(p.price)}</span>${p.compareAt ? `<span class="was">${inr(p.compareAt)}</span>` : ""}</div>
          <div class="rating">★ ${p.rating.toFixed(1)} (${p.reviews})</div>
        </div>
      </a>
    </article>`;
  };

  /* ---------- toast ---------- */
  V.toast = function (msg) {
    let wrap = qs(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; setTimeout(() => t.remove(), 300); }, 2600);
  };

  /* ---------- newsletter ---------- */
  V.subscribe = function (e) {
    e.preventDefault();
    e.target.reset();
    V.toast("You're on the list. Welcome to Velorex.");
  };

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "-40px" });
    qsa(".reveal").forEach((el) => io.observe(el));
  }
  V.initReveal = initReveal;

  /* ---------- favicon (orange diamond) ---------- */
  function injectHeadAssets() {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="%230f1320"/><path d="M16 6l8 10-8 10-8-10z" fill="%23f1592a"/></svg>';
    if (!qs('link[rel="icon"]')) {
      const link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      link.href = "data:image/svg+xml," + svg;
      document.head.appendChild(link);
    }
    if (!qs('meta[name="theme-color"]')) {
      const m = document.createElement("meta");
      m.name = "theme-color"; m.content = "#0f1320";
      document.head.appendChild(m);
    }
  }

  /* ---------- apply site settings ---------- */
  function applySettings() {
    const s = V.Settings.get();
    if (s.freeShipping) V.FREE_SHIPPING = s.freeShipping;

    // homepage hero overrides
    const sub = qs(".hero-sub"); if (sub && s.heroTitle) sub.textContent = s.heroTitle;
    const meta = qs(".hero-meta"); if (meta && s.heroSub) meta.textContent = s.heroSub;

    // announcement bar
    if (s.announceOn && s.announce && sessionStorage.getItem("velorex-announce-dismissed") !== "1" && qs("#navbar")) {
      const bar = document.createElement("div");
      bar.className = "announce";
      bar.innerHTML = `<span>${s.announce}</span><button aria-label="Dismiss">✕</button>`;
      bar.querySelector("button").addEventListener("click", () => {
        bar.remove(); document.body.classList.remove("has-announce");
        sessionStorage.setItem("velorex-announce-dismissed", "1");
      });
      document.body.prepend(bar);
      document.body.classList.add("has-announce");
    }
  }

  /* ---------- mount ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    injectHeadAssets();
    applySettings();
    const navMount = qs("#navbar");
    if (navMount) navMount.innerHTML = navbar();
    const footMount = qs("#footer");
    if (footMount) footMount.innerHTML = footer();

    // scroll state
    const nav = qs("#nav");
    const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);

    // mobile menu
    const mb = qs("#menuBtn"), mm = qs("#mobileMenu");
    if (mb && mm) mb.addEventListener("click", () => mm.classList.toggle("open"));

    Cart.updateBadge();
    initReveal();
  });
})();
