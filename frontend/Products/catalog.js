/* Shared by the Products, Product details and Cart pages.
   The products themselves are NOT here any more: they come from the API (see ../js/api.js).
   SIZES and GRINDS mirror backend/config/pricing.js. If you change one, change the other. */
var SIZES = {250: 1, 500: 1.8, 1000: 3.3};
var GRINDS = ['Whole beans', 'Espresso', 'Moka pot', 'Filter', 'French press'];
var ROAST_COLORS = {'Light roast': '#B9824F', 'Medium roast': '#8A5A3A', 'Medium dark roast': '#6B4226', 'Dark roast': '#3E2A1D'};
function $(id) { return document.getElementById(id); }
function money(n) { return '$' + n.toFixed(2); }
function sizeLabel(s) { return s >= 1000 ? '1 kg' : s + ' g'; }

/* Fallback bag illustration, shown if a photo file is missing */
function bag(color) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="120" viewBox="0 0 96 120">' +
    '<path d="M18 22h60l6 92H12z" fill="' + color + '"/><path d="M18 22h60l-4-14H22z" fill="#2B1A10"/>' +
    '<rect x="26" y="46" width="44" height="40" rx="3" fill="#F5E9D6" fill-opacity=".92"/>' +
    '<ellipse cx="48" cy="66" rx="9" ry="12" fill="' + color + '" transform="rotate(25 48 66)"/>' +
    '<path d="M44 56q6 10 8 20" stroke="#F5E9D6" stroke-width="2" fill="none"/></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
document.addEventListener('error', function (e) {          // missing photo -> bag illustration
  var img = e.target;
  if (img.tagName !== 'IMG' || !img.dataset.roast || img.classList.contains('fallback')) return;
  img.classList.add('fallback'); img.src = bag(ROAST_COLORS[img.dataset.roast] || '#6B4226');
}, true);

/* Cart storage: same key and shape that cart.js reads. Product ids are now the MongoDB _id strings. */
function readCart() {
  try {
    var raw = localStorage.getItem('coffeeCart');
    if (raw) { var s = JSON.parse(raw); if (s && s.items) return s; }
  } catch (e) {}
  return {items: [], delivery: 'standard', pay: null};
}
function writeCart(s) { try { localStorage.setItem('coffeeCart', JSON.stringify(s)); } catch (e) {} }
function updateBadge() {
  $('count').textContent = readCart().items.reduce(function (n, it) { return n + it.qty; }, 0);
}
function addToCart(id, size, grind) {
  var s = readCart();
  var found = s.items.filter(function (it) { return it.id === id && it.size === size && it.grind === grind; })[0];
  if (found) found.qty = Math.min(20, found.qty + 1); else s.items.push({id: id, size: size, grind: grind, qty: 1});
  writeCart(s); updateBadge();
}

var toastTimer;
function toast(msg) {
  var el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}

/* Theme toggle and account name in the navbar (same behaviour as the cart page) */
function initShell() {
  var root = document.documentElement, themeBtn = $('theme');
  function setTheme(t) {
    root.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀' : '☾';
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
  setTheme(savedTheme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });
  try {
    var who = JSON.parse(localStorage.getItem('coffeeUser'));
    if (who && who.name) $('account').textContent = who.name.split(' ')[0];
  } catch (e) {}
  updateBadge();
}

/* One product card. Used by the listing page and the details page (full = true). */
function productCard(p, full) {
  var E = API.esc, link = 'product.html?id=' + encodeURIComponent(p._id);
  var beans = [1, 2, 3, 4, 5].map(function (n) { return '<i' + (n <= p.level ? ' class="on"' : '') + '></i>'; }).join('');
  var sizes = Object.keys(SIZES).map(function (s) { return '<option value="' + s + '">' + sizeLabel(+s) + '</option>'; }).join('');
  var grinds = GRINDS.map(function (g) { return '<option>' + g + '</option>'; }).join('');
  var img = '<img src="' + E(API.imageUrl(p.image, 'images/')) + '" alt="' + E(p.name) + ' coffee beans" data-roast="' + E(p.roast) + '"' + (full ? '' : ' loading="lazy"') + '>';
  var photo = full ? img : '<a href="' + link + '" aria-label="View ' + E(p.name) + '">' + img + '</a>';
  var title = full ? E(p.name) : '<a href="' + link + '">' + E(p.name) + '</a>';
  return '<article class="pcard" data-id="' + E(p._id) + '">' +
    '<div class="photo">' + photo + (p.tag ? '<span class="tag">' + E(p.tag) + '</span>' : '') + '</div>' +
    '<div class="pbody"><' + (full ? 'h1' : 'h3') + '>' + title + '</' + (full ? 'h1' : 'h3') + '><div class="origin">' + E(p.origin) + '</div>' +
    '<span class="roast">' + E(p.roast) + '</span>' +
    '<p class="desc">' + E(p.desc) + '</p>' +
    '<div class="notes">' + (p.notes || []).map(function (n) { return '<span>' + E(n) + '</span>'; }).join('') + '</div>' +
    '<div class="level" aria-label="Roast level ' + p.level + ' of 5">Roast ' + beans + '</div>' +
    '<div class="buy"><label>Bag size<select data-k="size">' + sizes + '</select></label>' +
    '<label>Grind<select data-k="grind">' + grinds + '</select></label>' +
    '<div class="foot"><div class="pprice"><span data-price>' + money(p.price) + '</span><small>per bag</small></div>' +
    (p.inStock === false
      ? '<button class="btn" type="button" disabled>Out of stock</button>'
      : '<button class="btn" type="button" data-add>Add to cart</button>') +
    '</div></div></div></article>';
}

/* Size and add-to-cart behaviour for any container of productCard()s. lookup(id) returns the product. */
function wireCards(container, lookup) {
  container.addEventListener('change', function (e) {
    var card = e.target.closest('.pcard');
    if (!card || e.target.dataset.k !== 'size') return;
    card.querySelector('[data-price]').textContent = money(lookup(card.dataset.id).price * SIZES[e.target.value]);
  });
  container.addEventListener('click', function (e) {
    if (!e.target.closest('[data-add]')) return;
    var card = e.target.closest('.pcard'), id = card.dataset.id;
    addToCart(id, +card.querySelector('[data-k=size]').value, card.querySelector('[data-k=grind]').value);
    toast(lookup(id).name + ' added to your cart');
  });
}
