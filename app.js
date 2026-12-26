const products = [
  {id:1,name:"Galaxy A56 5G",kind:"Android",spec:"8GB / 256GB",price:6499000,image:"images/hp-samsung.png",imageAlt:"Samsung Galaxy A56 5G",badge:"Terlaris"},
  {id:2,name:"Redmi Note 14",kind:"Android",spec:"8GB / 256GB",price:3299000,image:"images/hp-redmi.png",imageAlt:"Xiaomi Redmi Note 14",badge:"Harga hemat"},
  {id:3,name:"OPPO Reno 13F",kind:"Android",spec:"12GB / 256GB",price:4599000,image:"images/hp-oppo.png",imageAlt:"OPPO Reno 13F",badge:"Baru"},
  {id:4,name:"iPhone 15",kind:"iPhone",spec:"128GB",price:12999000,image:"images/hp-iphone.png",imageAlt:"Apple iPhone 15",badge:""},
  {id:5,name:"iPhone 16",kind:"iPhone",spec:"128GB",price:14999000,image:"images/hp-iphonepro.png",imageAlt:"Apple iPhone 16",badge:"Pilihan"},
  {id:6,name:"vivo V40 Lite",kind:"Android",spec:"8GB / 256GB",price:3599000,image:"images/hp-vivo.png",imageAlt:"vivo V40 Lite",badge:""}
];
const $ = (s) => document.querySelector(s);
const money = (n) => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
const key = "hpkita-cart", saved = JSON.parse(localStorage.getItem(key) || "{}");
const cart = Object.fromEntries(Object.entries(saved).filter(([id,n]) => products.some((p) => p.id === +id) && Number.isInteger(n) && n > 0));
const save = () => localStorage.setItem(key, JSON.stringify(cart));
const count = () => Object.values(cart).reduce((sum,n) => sum+n,0);
if ($("#cart-count")) $("#cart-count").textContent = count();
if ($("#year")) $("#year").textContent = new Date().getFullYear();

if ($("#product-grid")) {
  let category = "Semua";
  const render = () => {
    const query = $("#search").value.trim().toLowerCase();
    let list = products.filter((p) => (category === "Semua" || p.kind === category) && `${p.name} ${p.kind}`.toLowerCase().includes(query));
    if ($("#sort").value === "low") list.sort((a,b) => a.price-b.price);
    if ($("#sort").value === "high") list.sort((a,b) => b.price-a.price);
    $("#product-grid").innerHTML = list.map((p) => `<article class="product-card"><div class="product-art">${p.badge && `<span class="badge">${p.badge}</span>`}<img src="${p.image}" alt="${p.imageAlt}"></div><div class="product-info"><span class="product-kind">${p.kind}</span><h3 class="product-name">${p.name}</h3><span class="product-spec">${p.spec}</span><div class="product-bottom"><b>${money(p.price)}</b><button class="add-button" data-add="${p.id}">+ Keranjang</button></div></div></article>`).join("");
    $("#empty-state").hidden = list.length > 0;
  };
  $("#filters").onclick = (e) => {
    const button = e.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item === button));
    render();
  };
  $("#search").oninput = render;
  $("#sort").onchange = render;
  $("#product-grid").onclick = (e) => {
    const button = e.target.closest("[data-add]");
    if (!button) return;
    cart[button.dataset.add] = (cart[button.dataset.add] || 0) + 1;
    save();
    $("#cart-count").textContent = count();
  };
  render();
}

if ($("#cart-items")) {
  const render = () => {
    const items = Object.entries(cart);
    $("#cart-empty").hidden = items.length > 0;
    $("#cart-content").hidden = !items.length;
    $("#cart-total").textContent = money(items.reduce((sum,[id,n]) => sum + products.find((p) => p.id === +id).price*n,0));
    $("#cart-items").innerHTML = items.map(([id,n]) => {
      const p = products.find((item) => item.id === +id);
      return `<article class="cart-line"><img src="${p.image}" alt=""><div><span>${p.kind}</span><h2>${p.name}</h2><p>${p.spec}</p><b>${money(p.price)}</b><div class="quantity"><button data-id="${id}" data-step="-1">−</button> ${n} <button data-id="${id}" data-step="1">+</button></div></div><button class="remove" data-remove="${id}">Hapus</button></article>`;
    }).join("");
  };
  $("#cart-items").onclick = (e) => {
    const button = e.target.closest("[data-id], [data-remove]");
    if (!button) return;
    const id = button.dataset.id || button.dataset.remove;
    if (button.hasAttribute("data-remove")) delete cart[id];
    else { cart[id] += +button.dataset.step; if (cart[id] < 1) delete cart[id]; }
    save();
    $("#cart-count").textContent = count();
    render();
  };
  $("#checkout").onclick = () => { if (count()) location.href = "payment.html"; };
  render();
}

if ($("#payment-form")) {
  const items = Object.entries(cart), total = items.reduce((sum,[id,n]) => sum + products.find((p) => p.id === +id).price*n,0);
  $("#payment-empty").hidden = items.length > 0;
  $("#payment-content").hidden = !items.length;
  $("#order-items").innerHTML = items.map(([id,n]) => {
    const p = products.find((item) => item.id === +id);
    return `<div class="order-line"><span>${p.name} × ${n}</span><b>${money(p.price*n)}</b></div>`;
  }).join("");
  $("#order-total").textContent = money(total);
  $("#payment-form").onsubmit = (e) => {
    e.preventDefault();
    if (!items.length) return;
    const data = new FormData(e.currentTarget);
    $("#payment-content").hidden = true;
    $("#order-success").hidden = false;
    $("#order-success").textContent = `Terima kasih, ${data.get("name")}. Metode ${data.get("method")} dipilih. Ini simulasi, tidak ada pembayaran nyata.`;
    Object.keys(cart).forEach((id) => delete cart[id]);
    save();
    $("#cart-count").textContent = "0";
  };
}
