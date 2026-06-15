/* Velorex Fashion — My Account dashboard (client-side, localStorage-backed). */
(function () {
  const V = window.VELOREX;
  const $ = V.qs;
  const esc = (s) => (s == null ? "" : String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const fmtDate = (ts) => new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const TABS = [
    { key: "profile", label: "Profile" },
    { key: "orders", label: "Orders" },
    { key: "wishlist", label: "Wishlist" },
    { key: "addresses", label: "Addresses" },
    { key: "designs", label: "Saved Designs" },
    { key: "notifications", label: "Notifications" },
    { key: "settings", label: "Settings" },
  ];

  function currentTab() {
    const h = (location.hash || "#profile").slice(1);
    return TABS.some((t) => t.key === h) ? h : "profile";
  }

  function renderNav() {
    const tab = currentTab();
    const unread = V.Notifications.unread();
    $("#accNav").innerHTML = TABS.map((t) => {
      const badge = t.key === "notifications" && unread ? ` <span class="badge badge-gold" style="margin-left:6px">${unread}</span>` : "";
      return `<li><button class="${t.key === tab ? "active" : ""}" onclick="location.hash='${t.key}'">${t.label}${badge}</button></li>`;
    }).join("");
    const p = V.Account.get();
    $("#welcomeChip").textContent = p.name ? "Hi, " + p.name.split(" ")[0] : (p.email || "Guest");
  }

  function panel(title, body, actions) {
    return `<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px">
      <h3 style="margin:0">${title}</h3>${actions || ""}</div>${body}</div>`;
  }
  function empty(msg, cta) {
    return `<div class="panel"><div class="empty-state" style="min-height:200px"><p class="muted">${msg}</p>${cta || ""}</div></div>`;
  }

  /* ---------------- Profile ---------------- */
  function viewProfile() {
    const p = V.Account.get();
    return panel("Profile details", `
      <form class="form-grid" onsubmit="Account.saveProfile(event)">
        <div class="row-2">
          <div><label class="lbl">Full name</label><input class="input" name="name" value="${esc(p.name)}" placeholder="Your name"></div>
          <div><label class="lbl">Email</label><input class="input" name="email" type="email" value="${esc(p.email)}" placeholder="you@email.com" required></div>
        </div>
        <div class="row-2">
          <div><label class="lbl">Phone</label><input class="input" name="phone" value="${esc(p.phone)}" placeholder="+91 ..."></div>
          <div><label class="lbl">Preferred currency</label>
            <select class="input" name="currency"><option ${p.currency === "INR" ? "selected" : ""}>INR</option><option ${p.currency === "USD" ? "selected" : ""}>USD</option></select>
          </div>
        </div>
        <button class="btn btn-gold" type="submit" style="justify-self:start">Save Changes</button>
      </form>`)
      + `<div class="info-cards" style="margin-top:20px">
          <div class="info-card"><div class="ic-num">${V.Orders.all().length}</div><p class="muted" style="font-size:13px;text-transform:uppercase;letter-spacing:0.1em;margin-top:4px">Orders</p></div>
          <div class="info-card"><div class="ic-num">${V.Wishlist.items().length}</div><p class="muted" style="font-size:13px;text-transform:uppercase;letter-spacing:0.1em;margin-top:4px">Wishlist</p></div>
          <div class="info-card"><div class="ic-num">${V.Designs.all().length}</div><p class="muted" style="font-size:13px;text-transform:uppercase;letter-spacing:0.1em;margin-top:4px">Saved Designs</p></div>
        </div>`;
  }

  /* ---------------- Orders ---------------- */
  function viewOrders() {
    const orders = V.Orders.all();
    if (!orders.length) return empty("You have no orders yet.", `<a href="shop.html" class="btn btn-gold" style="margin-top:18px">Start shopping</a>`);
    return orders.map((o) => `
      <div class="panel" style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div>
            <p style="font-weight:600">#${esc(o.orderNumber)}</p>
            <p class="muted" style="font-size:13px">${fmtDate(o.date)} · ${o.items.reduce((n, i) => n + i.qty, 0)} item(s)</p>
          </div>
          <div style="text-align:right">
            <span class="badge badge-gold">${esc(o.status)}</span>
            <p style="font-weight:600;margin-top:8px">${V.inr(o.totals.total)}</p>
          </div>
        </div>
        <div class="divider"></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${o.items.map((i) => `<div style="display:flex;align-items:center;gap:12px">
            <div style="width:46px;height:52px;border-radius:6px;overflow:hidden;background:var(--card);flex-shrink:0"><img src="${V.imgUrl(i.img)}" alt="" style="width:100%;height:100%;object-fit:cover"></div>
            <div style="flex:1"><p style="font-size:14px">${esc(i.name)}</p><p class="muted" style="font-size:12px">${esc(i.variant)}${i.custom ? " · Custom" : ""} × ${i.qty}</p></div>
            <span style="font-size:14px">${V.inr(i.price * i.qty)}</span>
          </div>`).join("")}
        </div>
        <div style="display:flex;gap:10px;margin-top:16px">
          <a href="track-order.html" class="btn btn-outline btn-sm">Track Order</a>
          <button class="btn btn-ghost btn-sm" onclick="Account.reorder('${o.orderNumber}')">Reorder</button>
        </div>
      </div>`).join("");
  }

  /* ---------------- Wishlist ---------------- */
  function viewWishlist() {
    const items = V.Wishlist.items();
    if (!items.length) return empty("Your wishlist is empty. Tap the heart on any product to save it.", `<a href="shop.html" class="btn btn-gold" style="margin-top:18px">Browse products</a>`);
    return `<div class="grid grid-3">${items.map(V.productCard).join("")}</div>`;
  }

  /* ---------------- Addresses ---------------- */
  function viewAddresses() {
    const list = V.Addresses.all();
    const cards = list.length ? list.map((a) => `
      <div class="info-card" style="position:relative">
        ${a.isDefault ? '<span class="badge badge-gold" style="position:absolute;top:16px;right:16px">Default</span>' : ""}
        <p style="font-weight:600">${esc(a.fullName)}</p>
        <p class="muted" style="font-size:14px;margin-top:6px;line-height:1.6">${esc(a.line1)}${a.line2 ? ", " + esc(a.line2) : ""}<br>${esc(a.city)}, ${esc(a.state)} ${esc(a.zip)}<br>${esc(a.country || "IN")} · ${esc(a.phone)}</p>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
          ${a.isDefault ? "" : `<button class="btn btn-ghost btn-sm" onclick="Account.setDefaultAddr('${a.id}')">Set default</button>`}
          <button class="btn btn-ghost btn-sm" onclick="Account.removeAddr('${a.id}')" style="color:#f87171">Delete</button>
        </div>
      </div>`).join("") : `<p class="muted">No saved addresses yet.</p>`;

    return panel("Address book",
      `<div class="info-cards" style="margin-top:0;margin-bottom:20px">${cards}</div>
       <form class="form-grid" onsubmit="Account.addAddr(event)">
         <p class="eyebrow" style="margin:0">Add a new address</p>
         <div class="row-2">
           <div><label class="lbl">Full name</label><input class="input" name="fullName" required></div>
           <div><label class="lbl">Phone</label><input class="input" name="phone" required></div>
         </div>
         <div><label class="lbl">Address line 1</label><input class="input" name="line1" required></div>
         <div><label class="lbl">Address line 2</label><input class="input" name="line2"></div>
         <div class="row-2">
           <div><label class="lbl">City</label><input class="input" name="city" required></div>
           <div><label class="lbl">State</label><input class="input" name="state" required></div>
         </div>
         <div class="row-2">
           <div><label class="lbl">Postal code</label><input class="input" name="zip" required></div>
           <div><label class="lbl">Country</label><input class="input" name="country" value="IN"></div>
         </div>
         <label style="display:flex;align-items:center;gap:8px;font-size:14px"><input type="checkbox" name="isDefault"> Set as default</label>
         <button class="btn btn-gold" type="submit" style="justify-self:start">Save Address</button>
       </form>`);
  }

  /* ---------------- Designs ---------------- */
  function viewDesigns() {
    const list = V.Designs.all();
    if (!list.length) return empty("No saved designs yet.", `<a href="studio.html" class="btn btn-gold" style="margin-top:18px">Open the Studio</a>`);
    return `<div class="grid grid-3">${list.map((d) => `
      <div class="card">
        <div class="thumb" style="background:${esc(d.color)}"><img src="${esc(d.mockup)}" alt="${esc(d.name)}" style="object-fit:contain"></div>
        <div class="info">
          <h3>${esc(d.name)}</h3>
          <p class="muted" style="font-size:13px">${esc(d.product)} · ${d.layerCount || 0} element(s)</p>
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="btn btn-gold btn-sm" onclick="Account.designToCart('${d.id}')">Add to Bag</button>
            <button class="btn btn-ghost btn-sm" onclick="Account.removeDesign('${d.id}')" style="color:#f87171">Delete</button>
          </div>
        </div>
      </div>`).join("")}</div>`;
  }

  /* ---------------- Notifications ---------------- */
  function viewNotifications() {
    const list = V.Notifications.all();
    const actions = list.length ? `<button class="btn btn-ghost btn-sm" onclick="Account.markRead()">Mark all read</button>` : "";
    const body = list.length ? list.map((n) => `
      <div style="display:flex;gap:12px;padding:14px 0;border-bottom:1px solid var(--border)">
        <span style="width:8px;height:8px;border-radius:50%;margin-top:6px;background:${n.read ? "var(--border)" : "var(--gold)"};flex-shrink:0"></span>
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <p style="font-weight:${n.read ? "400" : "600"}">${esc(n.title)}</p>
            <span class="muted" style="font-size:12px;white-space:nowrap">${fmtDate(n.time)}</span>
          </div>
          ${n.body ? `<p class="muted" style="font-size:14px;margin-top:2px">${esc(n.body)}</p>` : ""}
          ${n.link ? `<a href="${esc(n.link)}" style="color:var(--gold);font-size:13px">View →</a>` : ""}
        </div>
      </div>`).join("") : `<p class="muted">You're all caught up.</p>`;
    return panel("Notifications", body, actions);
  }

  /* ---------------- Settings ---------------- */
  function viewSettings() {
    const p = V.Account.get();
    return panel("Preferences", `
      <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--border)">
        <span>Marketing emails &amp; drop alerts</span>
        <input type="checkbox" ${p.newsletter ? "checked" : ""} onchange="Account.toggleNewsletter(this.checked)">
      </label>
      <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0">
        <span>Preferred currency</span>
        <select class="input" style="width:auto" onchange="Account.setCurrency(this.value)">
          <option ${p.currency === "INR" ? "selected" : ""}>INR</option>
          <option ${p.currency === "USD" ? "selected" : ""}>USD</option>
        </select>
      </label>`)
      + panel("Danger zone", `
        <p class="muted" style="font-size:14px;margin-bottom:14px">This clears your locally stored account data — profile, orders, wishlist, addresses, designs and notifications.</p>
        <button class="btn btn-outline" style="color:#f87171;border-color:rgba(248,113,113,0.4)" onclick="Account.clearAll()">Clear all my data</button>`);
  }

  const VIEWS = { profile: viewProfile, orders: viewOrders, wishlist: viewWishlist, addresses: viewAddresses, designs: viewDesigns, notifications: viewNotifications, settings: viewSettings };

  function render() {
    renderNav();
    const tab = currentTab();
    $("#accContent").innerHTML = VIEWS[tab]();
    V.initReveal();
    if (tab === "notifications") setTimeout(() => V.Notifications.markAllRead(), 1200);
  }

  /* ---------------- actions ---------------- */
  window.Account = {
    saveProfile(e) {
      e.preventDefault();
      const f = e.target;
      V.Account.save({ name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), currency: f.currency.value });
      V.toast("Profile saved.");
      render();
    },
    addAddr(e) {
      e.preventDefault();
      const f = e.target;
      V.Addresses.add({ fullName: f.fullName.value, phone: f.phone.value, line1: f.line1.value, line2: f.line2.value, city: f.city.value, state: f.state.value, zip: f.zip.value, country: f.country.value || "IN", isDefault: f.isDefault.checked });
      V.toast("Address saved."); render();
    },
    removeAddr(id) { V.Addresses.remove(id); V.toast("Address removed."); render(); },
    setDefaultAddr(id) { V.Addresses.setDefault(id); render(); },
    removeDesign(id) { V.Designs.remove(id); V.toast("Design deleted."); render(); },
    designToCart(id) {
      const d = V.Designs.all().find((x) => x.id === id);
      if (!d) return;
      V.Cart.add({ id: "custom-" + id, name: "Custom " + d.product, variant: d.name, price: d.price, img: d.mockup, qty: 1, custom: true });
      V.toast("Added to bag."); location.href = "cart.html";
    },
    reorder(no) {
      const o = V.Orders.get(no); if (!o) return;
      o.items.forEach((i) => V.Cart.add({ id: "re-" + no + "-" + i.name, name: i.name, variant: i.variant, price: i.price, img: i.img, qty: i.qty, custom: i.custom }));
      V.toast("Items added to your bag."); location.href = "cart.html";
    },
    markRead() { V.Notifications.markAllRead(); render(); },
    toggleNewsletter(v) { V.Account.save({ newsletter: v }); V.toast(v ? "Subscribed to updates." : "Unsubscribed."); },
    setCurrency(v) { V.Account.save({ currency: v }); V.toast("Currency set to " + v + "."); },
    clearAll() {
      if (!confirm("Clear all your local account data? This can't be undone.")) return;
      ["velorex-profile", "velorex-orders", "velorex-addresses", "velorex-designs", "velorex-notifications", "velorex-wishlist"].forEach((k) => localStorage.removeItem(k));
      V.toast("All data cleared."); location.hash = "profile"; render();
    },
    signOut() {
      V.Auth.signOut();
      localStorage.removeItem("velorex-profile");
      V.toast("Signed out.");
      location.href = "index.html";
    },
  };

  document.addEventListener("DOMContentLoaded", function () {
    // Gate: must be signed in to view the account area.
    if (!V.Auth.isSignedIn()) {
      location.href = "auth.html?redirect=" + encodeURIComponent("account.html" + (location.hash || "#profile"));
      return;
    }
    if (!location.hash) location.hash = "profile";
    $("#signOutBtn").addEventListener("click", () => window.Account.signOut());
    render();
  });
  window.addEventListener("hashchange", render);
  ["account:change", "orders:change", "addresses:change", "designs:change", "notifications:change", "wishlist:change"].forEach((evt) =>
    document.addEventListener(evt, renderNav)
  );
})();
