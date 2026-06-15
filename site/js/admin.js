/* Velorex Fashion — Admin Panel (client-side, localStorage-backed). */
(function () {
  const V = window.VELOREX;
  const $ = V.qs, $$ = V.qsa;
  const esc = (s) => (s == null ? "" : String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const fmtDate = (ts) => new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");

  const PASS = "velorex-admin";
  const SESSION = "velorex-admin-session";
  const ORDER_STATUSES = ["Processing", "Printing", "Shipped", "Delivered", "Cancelled", "Refunded"];
  const TAG_OPTIONS = ["featured", "best", "new", "limited", "qikink"];

  const TABS = [
    { key: "dashboard", label: "Dashboard" },
    { key: "products", label: "Products" },
    { key: "orders", label: "Orders" },
    { key: "customers", label: "Customers" },
    { key: "coupons", label: "Coupons" },
    { key: "content", label: "Website" },
  ];

  /* ---------------- auth ---------------- */
  function isAuthed() { return sessionStorage.getItem(SESSION) === "1"; }

  window.Admin = {
    login(e) {
      e.preventDefault();
      if ($("#adminPass").value === PASS) { sessionStorage.setItem(SESSION, "1"); boot(); }
      else V.toast("Incorrect password.");
    },
    logout() { sessionStorage.removeItem(SESSION); location.reload(); },
  };

  /* ---------------- routing ---------------- */
  function currentTab() {
    const h = (location.hash || "#dashboard").slice(1).split("/")[0];
    return TABS.some((t) => t.key === h) ? h : "dashboard";
  }
  function renderNav() {
    const tab = currentTab();
    $("#adminNav").innerHTML = TABS.map((t) =>
      `<button class="${t.key === tab ? "active" : ""}" onclick="location.hash='${t.key}'">${t.label}</button>`).join("");
    $("#adminTitle").textContent = TABS.find((t) => t.key === tab).label;
  }

  const VIEWS = {
    dashboard: viewDashboard, products: viewProducts, orders: viewOrders,
    customers: viewCustomers, coupons: viewCoupons, content: viewContent,
  };
  function render() {
    if (!isAuthed()) return;
    renderNav();
    $("#adminContent").innerHTML = VIEWS[currentTab()]();
    $("#adminSide").classList.remove("open");
  }

  /* ---------------- dashboard ---------------- */
  function viewDashboard() {
    const orders = V.Orders.all();
    const revenue = orders.filter((o) => !["Cancelled", "Refunded"].includes(o.status)).reduce((s, o) => s + o.totals.total, 0);
    const products = V.Catalog.all();
    const customers = V.Customers.all();
    const cards = [
      { lbl: "Revenue", val: V.inr(revenue), sub: orders.length + " orders" },
      { lbl: "Orders", val: orders.length, sub: orders.filter((o) => o.status === "Processing").length + " to process" },
      { lbl: "Products", val: products.length, sub: products.filter((p) => p.tags.includes("qikink")).length + " print-on-demand" },
      { lbl: "Customers", val: customers.length, sub: customers.filter((c) => c.banned).length + " banned" },
    ];
    const recent = orders.slice(0, 6);
    return `
      <div class="stat-grid">${cards.map((c) => `<div class="stat"><div class="lbl">${c.lbl}</div><div class="val">${c.val}</div><div class="sub">${c.sub}</div></div>`).join("")}</div>
      <div class="admin-card" style="margin-top:24px">
        <div class="head"><h3>Recent Orders</h3><button class="icon-btn" onclick="location.hash='orders'">View all</button></div>
        <div class="tbl-wrap">${recent.length ? `<table class="atbl">
          <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th style="text-align:right">Total</th></tr></thead>
          <tbody>${recent.map((o) => `<tr>
            <td><strong>#${esc(o.orderNumber)}</strong></td><td>${fmtDate(o.date)}</td>
            <td>${o.items.reduce((n, i) => n + i.qty, 0)}</td><td><span class="pill pill-gold">${esc(o.status)}</span></td>
            <td style="text-align:right">${V.inr(o.totals.total)}</td></tr>`).join("")}</tbody></table>`
          : `<p class="muted" style="padding:24px">No orders yet. Place an order from the store to see it here.</p>`}</div>
      </div>`;
  }

  /* ---------------- products ---------------- */
  function viewProducts() {
    const list = V.Catalog.all();
    return `
      <div class="admin-card">
        <div class="head">
          <h3>Products (${list.length})</h3>
          <div style="display:flex;gap:8px">
            <button class="icon-btn" onclick="Admin.resetCatalog()">Reset to seed</button>
            <button class="btn btn-gold btn-sm" onclick="Admin.editProduct()">+ Add Product</button>
          </div>
        </div>
        <div class="tbl-wrap"><table class="atbl">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Tags</th><th>Sold</th><th style="text-align:right">Actions</th></tr></thead>
          <tbody>${list.map((p) => `<tr>
            <td><div class="row-prod"><img src="${V.imgUrl(p.imgs[0])}" alt=""><span>${esc(p.name)}</span></div></td>
            <td class="muted">${esc((p.category || "").replace(/-/g, " "))}</td>
            <td>${V.inr(p.price)}${p.compareAt ? ` <span class="muted" style="text-decoration:line-through;font-size:12px">${V.inr(p.compareAt)}</span>` : ""}</td>
            <td>${(p.tags || []).map((t) => `<span class="pill pill-gold" style="margin:1px">${t}</span>`).join("") || "—"}</td>
            <td>${p.sold || 0}</td>
            <td style="text-align:right;white-space:nowrap">
              <button class="icon-btn" onclick="Admin.editProduct('${p.id}')">Edit</button>
              <button class="icon-btn danger" onclick="Admin.deleteProduct('${p.id}')">Delete</button>
            </td></tr>`).join("")}</tbody>
        </table></div>
      </div>`;
  }

  Admin.editProduct = function (id) {
    const list = V.Catalog.all();
    const p = id ? list.find((x) => x.id === id) : null;
    const cats = V.categories.map((c) => `<option value="${c.slug}" ${p && p.category === c.slug ? "selected" : ""}>${c.name}</option>`).join("");
    const tags = TAG_OPTIONS.map((t) => `<label style="display:inline-flex;align-items:center;gap:6px;margin-right:14px;font-size:13px"><input type="checkbox" name="tag" value="${t}" ${p && (p.tags || []).includes(t) ? "checked" : ""}> ${t}</label>`).join("");
    openModal(`
      <h3>${p ? "Edit" : "Add"} Product</h3>
      <form onsubmit="Admin.saveProduct(event, '${id || ""}')">
        <div class="grid2">
          <div><label class="lbl">Name</label><input class="input" name="name" required value="${p ? esc(p.name) : ""}"></div>
          <div class="grid2 cols">
            <div><label class="lbl">Category</label><select class="input" name="category">${cats}</select></div>
            <div><label class="lbl">Sold count</label><input class="input" name="sold" type="number" value="${p ? p.sold || 0 : 0}"></div>
          </div>
          <div class="grid2 cols">
            <div><label class="lbl">Price (₹)</label><input class="input" name="price" type="number" required value="${p ? Math.round(p.price / 100) : ""}"></div>
            <div><label class="lbl">Compare-at (₹, optional)</label><input class="input" name="compareAt" type="number" value="${p && p.compareAt ? Math.round(p.compareAt / 100) : ""}"></div>
          </div>
          <div><label class="lbl">Main image URL or Unsplash photo id</label><input class="input" name="img" required value="${p ? esc(p.imgs[0]) : ""}" placeholder="https://… or 1521572163474-6864f9cf17ab"></div>
          <div><label class="lbl">Second image (optional)</label><input class="input" name="img2" value="${p && p.imgs[1] ? esc(p.imgs[1]) : ""}"></div>
          <div><label class="lbl">Tags</label><div style="margin-top:6px">${tags}</div></div>
        </div>
        <div class="actions"><button class="btn btn-gold" type="submit">${p ? "Save Changes" : "Add Product"}</button><button class="btn btn-ghost" type="button" onclick="Admin.closeModal()">Cancel</button></div>
      </form>`);
  };

  Admin.saveProduct = function (e, id) {
    e.preventDefault();
    const f = e.target;
    const list = V.Catalog.all();
    const tags = $$('input[name="tag"]', f).filter((c) => c.checked).map((c) => c.value);
    const imgs = [f.img.value.trim(), f.img2.value.trim()].filter(Boolean);
    const data = {
      name: f.name.value.trim(),
      category: f.category.value,
      price: Math.round(Number(f.price.value) * 100),
      compareAt: f.compareAt.value ? Math.round(Number(f.compareAt.value) * 100) : null,
      sold: Number(f.sold.value) || 0,
      tags, imgs,
    };
    if (id) {
      const i = list.findIndex((x) => x.id === id);
      list[i] = { ...list[i], ...data, slug: list[i].slug || slugify(data.name) };
    } else {
      list.unshift({ id: "px" + Date.now().toString(36), slug: slugify(data.name), rating: 5, reviews: 0, ...data });
    }
    V.Catalog.save(list);
    Admin.closeModal(); V.toast("Product saved."); render();
  };

  Admin.deleteProduct = function (id) {
    if (!confirm("Delete this product?")) return;
    V.Catalog.save(V.Catalog.all().filter((x) => x.id !== id));
    V.toast("Product deleted."); render();
  };
  Admin.resetCatalog = function () {
    if (!confirm("Reset catalog to the original seed products?")) return;
    V.Catalog.reset(); V.toast("Catalog reset."); render();
  };

  /* ---------------- orders ---------------- */
  function viewOrders() {
    const orders = V.Orders.all();
    if (!orders.length) return emptyCard("No orders yet. Place an order from the store to process it here.");
    return `<div class="admin-card"><div class="head"><h3>Orders (${orders.length})</h3></div>
      <div class="tbl-wrap"><table class="atbl">
        <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>${orders.map((o) => `<tr>
          <td><strong>#${esc(o.orderNumber)}</strong></td>
          <td>${fmtDate(o.date)}</td>
          <td class="muted">${esc(o.address ? o.address.fullName : "Guest")}</td>
          <td>${o.items.reduce((n, i) => n + i.qty, 0)}</td>
          <td>${V.inr(o.totals.total)}</td>
          <td><select class="status-select" onchange="Admin.setOrderStatus('${esc(o.orderNumber)}', this.value)">
            ${ORDER_STATUSES.map((s) => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select></td>
          <td><button class="icon-btn" onclick="Admin.viewOrder('${esc(o.orderNumber)}')">View</button></td>
        </tr>`).join("")}</tbody>
      </table></div></div>`;
  }
  Admin.setOrderStatus = function (no, status) { V.Orders.setStatus(no, status); V.toast("Order " + no + " → " + status); };
  Admin.viewOrder = function (no) {
    const o = V.Orders.get(no); if (!o) return;
    openModal(`<h3>Order #${esc(o.orderNumber)}</h3>
      <p class="muted" style="font-size:13px">${fmtDate(o.date)} · <span class="pill pill-gold">${esc(o.status)}</span></p>
      <div style="margin:16px 0;display:flex;flex-direction:column;gap:10px">
        ${o.items.map((i) => `<div style="display:flex;justify-content:space-between;font-size:14px"><span class="muted">${esc(i.name)} ${esc(i.variant || "")} × ${i.qty}</span><span>${V.inr(i.price * i.qty)}</span></div>`).join("")}
      </div>
      <div class="divider"></div>
      <div style="display:flex;justify-content:space-between"><span class="muted">Subtotal</span><span>${V.inr(o.totals.subtotal)}</span></div>
      ${o.totals.discount ? `<div style="display:flex;justify-content:space-between"><span class="muted">Discount</span><span style="color:var(--gold)">− ${V.inr(o.totals.discount)}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between"><span class="muted">Shipping</span><span>${o.totals.shipping ? V.inr(o.totals.shipping) : "Free"}</span></div>
      <div style="display:flex;justify-content:space-between;font-weight:600;margin-top:6px"><span>Total</span><span>${V.inr(o.totals.total)}</span></div>
      ${o.address ? `<div class="divider"></div><p class="eyebrow">Ship to</p><p class="muted" style="font-size:14px;line-height:1.6">${esc(o.address.fullName)}<br>${esc(o.address.line1)}, ${esc(o.address.city)}, ${esc(o.address.state)} ${esc(o.address.zip)}<br>${esc(o.address.phone)}</p>` : ""}
      <div class="actions"><button class="btn btn-ghost" type="button" onclick="Admin.closeModal()">Close</button></div>`);
  };

  /* ---------------- customers ---------------- */
  function viewCustomers() {
    const list = V.Customers.all();
    return `<div class="admin-card"><div class="head"><h3>Customers (${list.length})</h3></div>
      <div class="tbl-wrap"><table class="atbl">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Orders</th><th>Joined</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>${list.map((c) => `<tr>
          <td><strong>${esc(c.name)}</strong></td><td class="muted">${esc(c.email)}</td>
          <td><select class="status-select" onchange="Admin.setRole('${c.id}', this.value)">
            ${["CUSTOMER", "STAFF", "ADMIN"].map((r) => `<option ${c.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></td>
          <td>${c.orders || 0}</td><td class="muted">${fmtDate(c.joined)}</td>
          <td>${c.banned ? '<span class="pill pill-red">Banned</span>' : '<span class="pill pill-on">Active</span>'}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="icon-btn" onclick="Admin.toggleBan('${c.id}')">${c.banned ? "Unban" : "Ban"}</button>
            <button class="icon-btn danger" onclick="Admin.deleteCustomer('${c.id}')">Delete</button>
          </td></tr>`).join("")}</tbody>
      </table></div></div>`;
  }
  Admin.setRole = function (id, role) { V.Customers.update(id, { role }); V.toast("Role updated."); };
  Admin.toggleBan = function (id) { const c = V.Customers.all().find((x) => x.id === id); V.Customers.update(id, { banned: !c.banned }); V.toast(c.banned ? "Customer unbanned." : "Customer banned."); render(); };
  Admin.deleteCustomer = function (id) { if (!confirm("Delete this customer?")) return; V.Customers.remove(id); V.toast("Customer deleted."); render(); };

  /* ---------------- coupons ---------------- */
  function viewCoupons() {
    const list = V.Coupons.all();
    return `<div class="admin-card">
      <div class="head"><h3>Coupons (${list.length})</h3><button class="btn btn-gold btn-sm" onclick="Admin.editCoupon()">+ Add Coupon</button></div>
      <div class="tbl-wrap"><table class="atbl">
        <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
        <tbody>${list.map((c, i) => `<tr>
          <td><strong style="font-family:monospace">${esc(c.code)}</strong></td>
          <td class="muted">${c.type}</td>
          <td>${c.type === "PERCENT" ? c.value + "%" : c.type === "FIXED" ? V.inr(c.value) : "Free shipping"}</td>
          <td>${c.active === false ? '<span class="pill pill-off">Inactive</span>' : '<span class="pill pill-on">Active</span>'}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="icon-btn" onclick="Admin.toggleCoupon(${i})">${c.active === false ? "Enable" : "Disable"}</button>
            <button class="icon-btn" onclick="Admin.editCoupon(${i})">Edit</button>
            <button class="icon-btn danger" onclick="Admin.deleteCoupon(${i})">Delete</button>
          </td></tr>`).join("")}</tbody>
      </table></div></div>`;
  }
  Admin.editCoupon = function (i) {
    const list = V.Coupons.all();
    const c = i != null ? list[i] : null;
    openModal(`<h3>${c ? "Edit" : "Add"} Coupon</h3>
      <form onsubmit="Admin.saveCoupon(event, ${i != null ? i : "null"})">
        <div class="grid2">
          <div><label class="lbl">Code</label><input class="input" name="code" required value="${c ? esc(c.code) : ""}" placeholder="SUMMER20"></div>
          <div class="grid2 cols">
            <div><label class="lbl">Type</label><select class="input" name="type">
              <option value="PERCENT" ${c && c.type === "PERCENT" ? "selected" : ""}>Percentage</option>
              <option value="FIXED" ${c && c.type === "FIXED" ? "selected" : ""}>Fixed (₹)</option>
              <option value="FREESHIP" ${c && c.type === "FREESHIP" ? "selected" : ""}>Free shipping</option>
            </select></div>
            <div><label class="lbl">Value</label><input class="input" name="value" type="number" value="${c ? (c.type === "FIXED" ? Math.round(c.value / 100) : c.value) : 0}"></div>
          </div>
          <div><label class="lbl">Max discount (₹, for %)</label><input class="input" name="max" type="number" value="${c && c.max ? Math.round(c.max / 100) : ""}"></div>
        </div>
        <div class="actions"><button class="btn btn-gold" type="submit">Save</button><button class="btn btn-ghost" type="button" onclick="Admin.closeModal()">Cancel</button></div>
      </form>`);
  };
  Admin.saveCoupon = function (e, i) {
    e.preventDefault();
    const f = e.target, list = V.Coupons.all();
    const type = f.type.value;
    const c = {
      code: f.code.value.trim().toUpperCase(), type,
      value: type === "FIXED" ? Math.round(Number(f.value.value) * 100) : Number(f.value.value),
      max: f.max.value ? Math.round(Number(f.max.value) * 100) : undefined,
      label: type === "PERCENT" ? f.value.value + "% off" : type === "FIXED" ? "₹" + f.value.value + " off" : "Free shipping",
      active: true,
    };
    if (i != null) list[i] = { ...list[i], ...c }; else list.push(c);
    V.Coupons.save(list); Admin.closeModal(); V.toast("Coupon saved."); render();
  };
  Admin.toggleCoupon = function (i) { const list = V.Coupons.all(); list[i].active = list[i].active === false; V.Coupons.save(list); render(); };
  Admin.deleteCoupon = function (i) { if (!confirm("Delete coupon?")) return; const list = V.Coupons.all(); list.splice(i, 1); V.Coupons.save(list); V.toast("Coupon deleted."); render(); };

  /* ---------------- content / website ---------------- */
  function viewContent() {
    const s = V.Settings.get();
    return `<div class="admin-card"><div class="head"><h3>Website Settings</h3><button class="icon-btn" onclick="Admin.resetSettings()">Reset</button></div>
      <div style="padding:20px">
        <form class="set-grid" onsubmit="Admin.saveSettings(event)">
          <div><label class="lbl">Store name</label><input class="input" name="storeName" value="${esc(s.storeName)}"></div>
          <div class="toggle-row"><span>Show announcement bar</span><input type="checkbox" name="announceOn" ${s.announceOn ? "checked" : ""}></div>
          <div><label class="lbl">Announcement text</label><input class="input" name="announce" value="${esc(s.announce)}"></div>
          <div><label class="lbl">Hero headline</label><input class="input" name="heroTitle" value="${esc(s.heroTitle)}"></div>
          <div><label class="lbl">Hero subtitle</label><input class="input" name="heroSub" value="${esc(s.heroSub)}"></div>
          <div><label class="lbl">Free-shipping threshold (₹)</label><input class="input" name="freeShipping" type="number" value="${Math.round(s.freeShipping / 100)}"></div>
          <div class="grid2 cols" style="display:grid;gap:14px;grid-template-columns:1fr 1fr 1fr">
            <div><label class="lbl">Instagram</label><input class="input" name="instagram" value="${esc(s.instagram)}"></div>
            <div><label class="lbl">Twitter / X</label><input class="input" name="twitter" value="${esc(s.twitter)}"></div>
            <div><label class="lbl">YouTube</label><input class="input" name="youtube" value="${esc(s.youtube)}"></div>
          </div>
          <button class="btn btn-gold" type="submit" style="justify-self:start">Save Settings</button>
        </form>
      </div></div>
      <div class="admin-card" style="margin-top:20px"><div class="head"><h3>Collections</h3></div>
        <div class="tbl-wrap"><table class="atbl"><thead><tr><th>Name</th><th>Slug</th><th>Products</th></tr></thead>
          <tbody>${V.collections.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td class="muted">${esc(c.slug)}</td>
            <td>${V.Catalog.all().filter((p) => c.slug === "limited-drops" ? p.tags.includes("limited") : true).length}</td></tr>`).join("")}</tbody></table></div>
      </div>`;
  }
  Admin.saveSettings = function (e) {
    e.preventDefault();
    const f = e.target;
    V.Settings.save({
      storeName: f.storeName.value, announce: f.announce.value, announceOn: f.announceOn.checked,
      heroTitle: f.heroTitle.value, heroSub: f.heroSub.value,
      freeShipping: Math.round(Number(f.freeShipping.value) * 100),
      instagram: f.instagram.value, twitter: f.twitter.value, youtube: f.youtube.value,
    });
    V.toast("Settings saved — live on the store.");
  };
  Admin.resetSettings = function () { if (!confirm("Reset website settings to defaults?")) return; V.Settings.reset(); V.toast("Settings reset."); render(); };

  /* ---------------- modal ---------------- */
  function openModal(html) {
    $("#modalRoot").innerHTML = `<div class="modal-back" onclick="if(event.target===this)Admin.closeModal()"><div class="modal">${html}</div></div>`;
  }
  Admin.closeModal = function () { $("#modalRoot").innerHTML = ""; };

  function emptyCard(msg) { return `<div class="admin-card"><p class="muted" style="padding:40px;text-align:center">${msg}</p></div>`; }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!isAuthed()) { $("#adminLogin").style.display = "flex"; $("#adminApp").style.display = "none"; return; }
    $("#adminLogin").style.display = "none"; $("#adminApp").style.display = "flex";
    if (!location.hash) location.hash = "dashboard";
    render();
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.addEventListener("hashchange", () => { if (isAuthed()) render(); });
})();
