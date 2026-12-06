/* Same catalog, sizes and grinds as cart.js. Keep the two files in sync.
   Add `photo` paths: put your real photos in /images using these file names. */
var PRODUCTS = [
  {id: 1, name: 'Ethiopia Yirgacheffe', origin: 'Gedeo Zone, Ethiopia', roast: 'Light roast', level: 1, price: 14.00, color: '#B9824F',
   photo: 'images/ethiopia-yirgacheffe.jpg', tag: 'Bestseller', notes: ['Jasmine', 'Lemon', 'Peach'],
   desc: 'Floral and bright, grown above 1,900 metres. A clean cup that is lovely as a pour over.'},
  {id: 2, name: 'Colombia Huila', origin: 'Huila, Colombia', roast: 'Medium roast', level: 3, price: 12.50, color: '#8A5A3A',
   photo: 'images/colombia-huila.jpg', notes: ['Red apple', 'Caramel', 'Cocoa'],
   desc: 'Balanced and sweet with a smooth finish. Our everyday coffee, good in any brewer.'},
  {id: 3, name: 'Brazil Santos', origin: 'Minas Gerais, Brazil', roast: 'Medium dark roast', level: 4, price: 11.00, color: '#6B4226',
   photo: 'images/brazil-santos.jpg', notes: ['Hazelnut', 'Milk chocolate', 'Toast'],
   desc: 'Nutty, low in acidity and full in body. A dependable base for espresso and milk drinks.'},
  {id: 4, name: 'Sumatra Mandheling', origin: 'North Sumatra, Indonesia', roast: 'Dark roast', level: 5, price: 13.50, color: '#3E2A1D',
   photo: 'images/sumatra-mandheling.jpg', tag: 'Small batch', notes: ['Dark chocolate', 'Cedar', 'Molasses'],
   desc: 'Deep, earthy and syrupy. Strong enough to stand up to a French press.'}
];
var SIZES = {250: 1, 500: 1.8, 1000: 3.3};
var GRINDS = ['Whole beans', 'Espresso', 'Moka pot', 'Filter', 'French press'];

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

/* Cart storage: same key and shape that cart.js reads */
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

/* Render the product cards */
var filter = 'all';
function render() {
  $('grid').innerHTML = PRODUCTS.filter(function (p) { return filter === 'all' || p.roast === filter; }).map(function (p) {
    var beans = [1, 2, 3, 4, 5].map(function (n) { return '<i' + (n <= p.level ? ' class="on"' : '') + '></i>'; }).join('');
    var sizes = Object.keys(SIZES).map(function (s) { return '<option value="' + s + '">' + sizeLabel(+s) + '</option>'; }).join('');
    var grinds = GRINDS.map(function (g) { return '<option>' + g + '</option>'; }).join('');
    return '<article class="pcard" data-id="' + p.id + '">' +
      '<div class="photo"><img src="' + p.photo + '" alt="' + p.name + ' coffee beans" loading="lazy">' +
      (p.tag ? '<span class="tag">' + p.tag + '</span>' : '') + '</div>' +
      '<div class="pbody"><h3>' + p.name + '</h3><div class="origin">' + p.origin + '</div>' +
      '<span class="roast">' + p.roast + '</span>' +
      '<p class="desc">' + p.desc + '</p>' +
      '<div class="notes">' + p.notes.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div>' +
      '<div class="level" aria-label="Roast level ' + p.level + ' of 5">Roast ' + beans + '</div>' +
      '<div class="buy"><label>Bag size<select data-k="size">' + sizes + '</select></label>' +
      '<label>Grind<select data-k="grind">' + grinds + '</select></label>' +
      '<div class="foot"><div class="pprice"><span data-price>' + money(p.price) + '</span><small>per bag</small></div>' +
      '<button class="btn" type="button" data-add>Add to cart</button></div></div></div></article>';
  }).join('');
}

/* If a photo is missing, swap in the bag illustration instead of a broken image */
document.addEventListener('error', function (e) {
  var img = e.target;
  if (img.tagName !== 'IMG' || img.classList.contains('fallback')) return;
  var p = PRODUCTS.filter(function (x) { return x.id === +img.closest('.pcard').dataset.id; })[0];
  img.classList.add('fallback'); img.src = bag(p.color);
}, true);

/* Filter chips */
document.querySelector('.filters').addEventListener('click', function (e) {
  var c = e.target.closest('.chip');
  if (!c) return;
  filter = c.dataset.f;
  [].forEach.call(document.querySelectorAll('.chip'), function (b) { b.classList.toggle('on', b === c); });
  render();
});

/* Price updates when the size changes */
$('grid').addEventListener('change', function (e) {
  var card = e.target.closest('.pcard');
  if (!card || e.target.dataset.k !== 'size') return;
  var p = PRODUCTS.filter(function (x) { return x.id === +card.dataset.id; })[0];
  card.querySelector('[data-price]').textContent = money(p.price * SIZES[e.target.value]);
});

/* Add to cart: merge with a matching line, otherwise add a new one */
var toastTimer;
function toast(msg) {
  var el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}
$('grid').addEventListener('click', function (e) {
  if (!e.target.closest('[data-add]')) return;
  var card = e.target.closest('.pcard'), id = +card.dataset.id;
  var size = +card.querySelector('[data-k=size]').value, grind = card.querySelector('[data-k=grind]').value;
  var s = readCart();
  var found = s.items.filter(function (it) { return it.id === id && it.size === size && it.grind === grind; })[0];
  if (found) found.qty = Math.min(20, found.qty + 1); else s.items.push({id: id, size: size, grind: grind, qty: 1});
  writeCart(s); updateBadge();
  toast(PRODUCTS.filter(function (x) { return x.id === id; })[0].name + ' added to your cart');
});

/* Theme toggle and account name, same as the cart page */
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

render(); updateBadge();
