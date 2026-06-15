/* Velorex Print-on-Demand Studio — vanilla canvas editor. */
(function () {
  const V = window.VELOREX;

  // Real product mockups from Qikink (https://qikink.com) — public S3 CDN.
  const QK = "https://qikink-stores.s3.ap-south-1.amazonaws.com/assets/mockups";
  const PRODUCTS = [
    { key: "tshirt", label: "T-Shirt", price: 159900,
      mockup: QK + "/2/3c5206a9-268b-41bc-9dfa-d75511b34045.jpg",
      area: { x: 33, y: 28, w: 34, h: 38 } },
    { key: "hoodie", label: "Hoodie", price: 429900,
      mockup: QK + "/5/9bd43925-3bff-4f53-9d92-80c14714fd19.jpg",
      area: { x: 34, y: 32, w: 32, h: 30 } },
    { key: "sweatshirt", label: "Sweatshirt", price: 329900,
      mockup: QK + "/4/23175e0b-febe-4d12-83e2-f9a76506d24f.jpg",
      area: { x: 34, y: 30, w: 32, h: 32 } },
    { key: "tote", label: "Tote Bag", price: 99900,
      mockup: QK + "/19/eb4b0c27-02ab-4a23-8c02-e60e9460c4f6.jpg",
      area: { x: 32, y: 34, w: 36, h: 40 } },
  ];
  const FONTS = ["Inter", "Space Grotesk", "Georgia", "Courier New", "Impact", "Arial Black"];
  const PLACEMENTS = [["FRONT","Front"],["BACK","Back"],["LEFT_SLEEVE","L. Sleeve"],["RIGHT_SLEEVE","R. Sleeve"]];
  const PRINT_FEE = 30000;

  const state = {
    product: "tshirt",
    color: "#000000",
    placement: "FRONT",
    name: "Untitled Design",
    layers: [],
    selected: null,
  };
  let uidc = 0;
  const uid = () => "l" + ++uidc;

  function product() { return PRODUCTS.find(p => p.key === state.product); }

  /* ---------- rendering ---------- */
  function render() {
    renderCanvas();
    renderProperties();
    renderLayers();
    const price = product().price + PRINT_FEE;
    V.qs("#estPrice").textContent = V.inr(price);
  }

  function renderCanvas() {
    const garment = V.qs("#garment");
    const prod = product();
    // Qikink mockup photo as the garment; swatch tints the stage behind it.
    garment.style.background = state.color;
    const mock = V.qs("#mockupImg");
    if (mock && mock.getAttribute("src") !== prod.mockup) mock.setAttribute("src", prod.mockup);
    const area = V.qs("#printArea");
    // position the print region over the garment chest per product
    const a = prod.area;
    area.style.left = a.x + "%"; area.style.top = a.y + "%";
    area.style.width = a.w + "%"; area.style.height = a.h + "%";
    const visible = state.layers.filter(l => l.placement === state.placement).sort((a, b) => a.z - b.z);
    area.innerHTML = visible.map(l => {
      const sel = state.selected === l.id ? " selected" : "";
      const style = `left:${l.x*100}%;top:${l.y*100}%;width:${l.w*100}%;${l.type==='image'?`height:${l.h*100}%;`:''}transform:rotate(${l.rot}deg);z-index:${l.z}`;
      const inner = l.type === "image"
        ? `<img src="${l.src}" alt="">`
        : `<span class="txt" style="font-family:'${l.font}';font-size:${l.size}px;color:${l.color};font-weight:${l.bold?700:400}">${escapeHtml(l.text)}</span>`;
      return `<div class="layer${sel}" data-id="${l.id}" style="${style}">${inner}</div>`;
    }).join("");
    bindDrag();
    V.qs("#placementLabel").textContent = state.placement.replace("_", " ");
  }

  function renderProperties() {
    const box = V.qs("#props");
    const l = state.layers.find(x => x.id === state.selected);
    if (!l) { box.innerHTML = `<p class="muted" style="font-size:14px">Select an element on the canvas to edit it.</p>`; return; }
    let html = "";
    if (l.type === "text") {
      html += field("Text", `<input class="input" value="${escapeAttr(l.text)}" oninput="Studio.update('text',this.value)">`);
      html += field("Font", `<select class="input" onchange="Studio.update('font',this.value)">${FONTS.map(f => `<option ${f===l.font?'selected':''}>${f}</option>`).join("")}</select>`);
      html += range("Font size", "size", 10, 80, l.size);
      html += field("Color", `<input type="color" value="${l.color}" oninput="Studio.update('color',this.value)" style="width:100%;height:38px;background:none;border:none">`);
    }
    html += range("Size", "w", 10, 100, Math.round(l.w * 100));
    html += range("Rotation", "rot", -180, 180, l.rot);
    html += `<button class="btn btn-outline btn-block" style="margin-top:14px;color:#f87171;border-color:rgba(248,113,113,0.4)" onclick="Studio.removeSelected()">Delete Layer</button>`;
    box.innerHTML = html;
  }

  function renderLayers() {
    const box = V.qs("#layerList");
    if (!state.layers.length) { box.innerHTML = `<p class="muted" style="font-size:14px">No layers yet.</p>`; return; }
    box.innerHTML = `<ul class="layer-list">` + state.layers.map(l =>
      `<li><button class="${state.selected===l.id?'active':''}" onclick="Studio.select('${l.id}')">${l.type==='text'?'T ':'▣ '}${l.type==='text'?escapeHtml(l.text):'Image'} · ${l.placement.replace('_',' ')}</button></li>`
    ).join("") + `</ul>`;
  }

  function field(label, inner) { return `<div style="margin-bottom:14px"><label class="lbl">${label}</label>${inner}</div>`; }
  function range(label, prop, min, max, val) {
    return `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between"><label class="lbl">${label}</label><span class="muted" style="font-size:12px">${val}</span></div>
      <input type="range" class="range" min="${min}" max="${max}" value="${val}" oninput="Studio.update('${prop}',+this.value)"></div>`;
  }
  function escapeHtml(s) { return (s||"").replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])); }
  function escapeAttr(s) { return (s||"").replace(/"/g, "&quot;"); }

  /* ---------- drag ---------- */
  function bindDrag() {
    const area = V.qs("#printArea");
    V.qsa(".layer", area).forEach(el => {
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        const id = el.dataset.id;
        Studio.select(id);
        const l = state.layers.find(x => x.id === id);
        const rect = area.getBoundingClientRect();
        const offX = (e.clientX - rect.left) / rect.width - l.x;
        const offY = (e.clientY - rect.top) / rect.height - l.y;
        el.setPointerCapture(e.pointerId);
        const move = (ev) => {
          l.x = clamp((ev.clientX - rect.left) / rect.width - offX);
          l.y = clamp((ev.clientY - rect.top) / rect.height - offY);
          el.style.left = l.x * 100 + "%"; el.style.top = l.y * 100 + "%";
        };
        const up = () => { el.releasePointerCapture(e.pointerId); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
      });
    });
  }
  const clamp = (v) => Math.max(0, Math.min(1, v));

  /* ---------- public API ---------- */
  window.Studio = {
    init() {
      // product buttons
      V.qs("#prodBtns").innerHTML = PRODUCTS.map(p =>
        `<button class="tool-btn ${p.key===state.product?'active':''}" data-k="${p.key}" onclick="Studio.setProduct('${p.key}')">${p.label}</button>`).join("");
      V.qs("#colorBtns").innerHTML = V.colors.map(c =>
        `<button class="swatch ${c.hex===state.color?'active':''}" data-c="${c.hex}" title="${c.name}" style="background:${c.hex}" onclick="Studio.setColor('${c.hex}')"></button>`).join("");
      V.qs("#placeTabs").innerHTML = PLACEMENTS.map(p =>
        `<button class="${p[0]===state.placement?'active':''}" data-p="${p[0]}" onclick="Studio.setPlacement('${p[0]}')">${p[1]}</button>`).join("");
      // deselect on canvas bg click
      V.qs("#printArea").addEventListener("click", (e) => { if (e.target.id === "printArea") Studio.select(null); });
      render();
    },
    setProduct(k) { state.product = k; syncActive("#prodBtns","data-k",k); render(); },
    setColor(hex) { state.color = hex; syncActive("#colorBtns","data-c",hex); render(); },
    setPlacement(p) { state.placement = p; state.selected = null; syncActive("#placeTabs","data-p",p); render(); },
    setName(v) { state.name = v; },
    addText() {
      const id = uid();
      state.layers.push({ id, type: "text", placement: state.placement, x: 0.18, y: 0.4, w: 0.64, rot: 0, z: state.layers.length, text: "YOUR TEXT", font: "Space Grotesk", size: 30, color: "#FFFFFF", bold: true });
      state.selected = id; render();
    },
    addImage(input) {
      const file = input.files[0]; if (!file) return;
      if (file.size > 10 * 1024 * 1024) return V.toast("Max file size 10MB.");
      const reader = new FileReader();
      reader.onload = () => {
        const id = uid();
        state.layers.push({ id, type: "image", placement: state.placement, x: 0.2, y: 0.22, w: 0.6, h: 0.55, rot: 0, z: state.layers.length, src: reader.result });
        state.selected = id; render();
      };
      reader.readAsDataURL(file);
      input.value = "";
    },
    select(id) { state.selected = id; render(); },
    update(prop, val) {
      const l = state.layers.find(x => x.id === state.selected); if (!l) return;
      if (prop === "w") l.w = val / 100; else l[prop] = val;
      render();
    },
    removeSelected() {
      state.layers = state.layers.filter(x => x.id !== state.selected);
      state.selected = null; render();
    },
    save() {
      const p = product();
      V.Designs.add({
        name: state.name || "Untitled Design",
        product: p.label,
        productKey: state.product,
        color: state.color,
        mockup: p.mockup,
        layerCount: state.layers.length,
        price: p.price + PRINT_FEE,
        doc: { productType: state.product, color: state.color, layers: state.layers },
      });
      V.Notifications.add({ type: "design", title: "Design saved", body: '"' + (state.name || "Untitled Design") + '" was saved to your account.', link: "account.html#designs" });
      V.toast("Design saved to your account.");
    },
    addToCart() {
      if (!state.layers.length) return V.toast("Add at least one element to your design.");
      V.Cart.add({
        id: "custom-" + Date.now(), name: "Custom " + product().label, variant: state.name,
        price: product().price + PRINT_FEE, img: product().mockup, qty: 1, custom: true,
      });
      V.toast("Custom design added to bag.");
      setTimeout(() => location.href = "cart.html", 500);
    },
  };

  function syncActive(sel, attr, val) {
    V.qsa(sel + " [" + attr + "]").forEach(b => b.classList.toggle("active", b.getAttribute(attr) === val));
  }

  document.addEventListener("DOMContentLoaded", () => { if (V.qs("#garment")) Studio.init(); });
})();
