/* Product catalog. Prices are for a 250g bag. */
var PRODUCTS = [
  {id: 1, name: 'Ethiopia Yirgacheffe', origin: 'Gedeo Zone, Ethiopia', roast: 'Light roast', price: 14.00, color: '#B9824F'},
  {id: 2, name: 'Colombia Huila', origin: 'Huila, Colombia', roast: 'Medium roast', price: 12.50, color: '#8A5A3A'},
  {id: 3, name: 'Brazil Santos', origin: 'Minas Gerais, Brazil', roast: 'Medium dark roast', price: 11.00, color: '#6B4226'},
  {id: 4, name: 'Sumatra Mandheling', origin: 'North Sumatra, Indonesia', roast: 'Dark roast', price: 13.50, color: '#3E2A1D'}
];
var SIZES = {250: 1, 500: 1.8, 1000: 3.3};
var GRINDS = ['Whole beans', 'Espresso', 'Moka pot', 'Filter', 'French press'];
var PROMOS = {BEAN10: {type: 'percent', value: 0.10, label: 'BEAN10'}, FREESHIP: {type: 'ship', value: 0, label: 'FREESHIP'}};
var FREE_SHIP_AT = 40, SHIP_FEE = 4.99, EXPRESS_FEE = 9.99, COD_FEE = 3.00;

/* State, saved in localStorage when the browser allows it */
var state = {items: [], delivery: 'standard', pay: null, promo: null};
/* The promo code is never saved, so it is gone every time the page opens */
function save() {
  try {
    var copy = JSON.parse(JSON.stringify(state));
    delete copy.promo;
    localStorage.setItem('coffeeCart', JSON.stringify(copy));
  } catch (e) {}
}
function load() {
  try {
    var raw = localStorage.getItem('coffeeCart');
    if (raw) { state = JSON.parse(raw); return; }
  } catch (e) {}
  state.items = [
    {id: 1, size: 500, grind: 'Whole beans', qty: 1},
    {id: 2, size: 250, grind: 'Filter', qty: 2}
  ];
}

/* Helpers */
function money(n) { return '$' + n.toFixed(2); }
function product(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
function unit(it) { return product(it.id).price * SIZES[it.size]; }
function $(id) { return document.getElementById(id); }

/* Coffee bag illustration drawn as SVG so no image files are needed */
function bag(color) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="120" viewBox="0 0 96 120">' +
    '<path d="M18 22h60l6 92H12z" fill="' + color + '"/>' +
    '<path d="M18 22h60l-4-14H22z" fill="#2B1A10"/>' +
    '<rect x="26" y="46" width="44" height="40" rx="3" fill="#F5E9D6" fill-opacity=".92"/>' +
    '<ellipse cx="48" cy="66" rx="9" ry="12" fill="' + color + '" transform="rotate(25 48 66)"/>' +
    '<path d="M44 56q6 10 8 20" stroke="#F5E9D6" stroke-width="2" fill="none"/></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* Render the list of cart items */
function renderItems() {
  var box = $('items');
  $('empty').hidden = state.items.length > 0;
  box.innerHTML = state.items.map(function (it, i) {
    var p = product(it.id), line = unit(it) * it.qty;
    var sizeOpts = Object.keys(SIZES).map(function (s) {
      return '<option value="' + s + '"' + (+s === it.size ? ' selected' : '') + '>' + (s >= 1000 ? '1 kg' : s + ' g') + '</option>';
    }).join('');
    var grindOpts = GRINDS.map(function (g) {
      return '<option' + (g === it.grind ? ' selected' : '') + '>' + g + '</option>';
    }).join('');
    return '<article class="item" data-i="' + i + '">' +
      '<img src="' + bag(p.color) + '" alt="' + p.name + ' bag">' +
      '<div class="info"><h3>' + p.name + '</h3><div class="origin">' + p.origin + '</div>' +
      '<span class="roast">' + p.roast + '</span>' +
      '<div class="opts"><label>Bag size<select data-k="size">' + sizeOpts + '</select></label>' +
      '<label>Grind<select data-k="grind">' + grindOpts + '</select></label></div></div>' +
      '<div class="side"><div class="price">' + money(line) + '<small>' + money(unit(it)) + ' each</small></div>' +
      '<div class="qty"><button data-a="dec" aria-label="Decrease"' + (it.qty <= 1 ? ' disabled' : '') + '>−</button><span>' + it.qty + '</span><button data-a="inc" aria-label="Increase">+</button></div>' +
      '<button class="rm" data-a="rm">Remove</button></div></article>';
  }).join('');
}

/* Work out every number in the summary */
function totals() {
  var subtotal = state.items.reduce(function (s, it) { return s + unit(it) * it.qty; }, 0);
  var promoSave = 0, freeShip = false;
  if (state.promo && PROMOS[state.promo]) {
    var pr = PROMOS[state.promo];
    if (pr.type === 'percent') promoSave = subtotal * pr.value;
    if (pr.type === 'ship') freeShip = true;
  }
  var net = subtotal - promoSave, ship = 0;
  var cod = (state.items.length && state.pay === 'cod') ? COD_FEE : 0;
  if (state.items.length) {
    if (state.delivery === 'express') ship = EXPRESS_FEE;
    else ship = (net >= FREE_SHIP_AT || freeShip) ? 0 : SHIP_FEE;
  }
  return {subtotal: subtotal, promoSave: promoSave, net: net, ship: ship, cod: cod, total: net + ship + cod, freeShip: freeShip};
}

/* Render the summary, tracker and badge */
function renderSummary() {
  var t = totals(), n = state.items.reduce(function (s, it) { return s + it.qty; }, 0);
  $('count').textContent = n;
  $('sSub').textContent = money(t.subtotal);
  $('rowPromo').hidden = !(t.promoSave > 0);
  $('sPromo').textContent = '− ' + money(t.promoSave);
  $('promoName').textContent = state.promo ? '(' + state.promo + ')' : '';
  $('sShip').textContent = t.ship === 0 ? 'Free' : money(t.ship);
  $('rowCod').hidden = t.cod === 0;
  $('sCod').textContent = money(t.cod);
  $('sTotal').textContent = money(t.total);
  $('dTotal').textContent = money(t.total);
  $('checkout').disabled = n === 0;
  $('checkout').style.opacity = n === 0 ? .5 : 1;

  var left = FREE_SHIP_AT - t.net;
  $('shipMsg').textContent = n === 0 ? 'Add beans to unlock free shipping over ' + money(FREE_SHIP_AT) :
    (left <= 0 || t.freeShip) ? 'You have unlocked free shipping. Enjoy!' :
    'Add ' + money(left) + ' more to unlock free shipping';
  $('shipFill').style.width = (t.freeShip ? 100 : Math.min(100, t.net / FREE_SHIP_AT * 100)) + '%';
}

function render() { renderItems(); renderSummary(); renderSuggest(); save(); }

/* Toast message */
var toastTimer;
function toast(msg) {
  var el = $('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}

/* Item actions: quantity, remove, size and grind */
$('items').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-a]');
  if (!b) return;
  var i = +b.closest('.item').dataset.i, it = state.items[i], a = b.dataset.a;
  if (a === 'inc') it.qty = Math.min(20, it.qty + 1);
  if (a === 'dec') it.qty = Math.max(1, it.qty - 1);
  if (a === 'rm') { state.items.splice(i, 1); toast('Item removed'); }
  render();
});
$('items').addEventListener('change', function (e) {
  var s = e.target.closest('select');
  if (!s) return;
  var it = state.items[+s.closest('.item').dataset.i];
  if (s.dataset.k === 'size') it.size = +s.value; else it.grind = s.value;
  render();
});

/* Promo code: always typed in capitals */
$('promo').addEventListener('input', function () { this.value = this.value.toUpperCase(); });

$('promoForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var code = $('promo').value.trim().toUpperCase(), msg = $('promoMsg');
  if (PROMOS[code]) {
    state.promo = code; msg.textContent = 'Code ' + code + ' applied'; msg.className = 'msg ok';
  } else {
    state.promo = null; msg.textContent = 'That code is not valid.'; msg.className = 'msg bad';
  }
  render();
});

/* Checkout drawer: opens from the Place Order button */
var form = $('checkoutForm'), drawer = $('drawer'), drawerBg = $('drawerBg');
function openDrawer() {
  autofill();
  drawer.classList.add('open'); drawerBg.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('lock');
}
function closeDrawer() {
  drawer.classList.remove('open'); drawerBg.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('lock');
}
$('checkout').addEventListener('click', function () {
  if (!state.items.length) { toast('Your cart is empty'); return; }
  openDrawer();
});
$('closeDrawer').addEventListener('click', closeDrawer);
drawerBg.addEventListener('click', closeDrawer);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

/* Registered customer: the login or registration page saves a profile under the key coffeeUser */
function getUser() {
  try { return JSON.parse(localStorage.getItem('coffeeUser')); } catch (e) { return null; }
}
function autofill() {
  var u = getUser();
  $('welcome').hidden = !u;
  $('signinHint').hidden = !!u;
  if (!u) return;
  ['name', 'phone', 'email', 'address', 'city', 'zip'].forEach(function (k) {
    if (u[k] && !form.elements[k].value) form.elements[k].value = u[k];
  });
  $('welcome').textContent = 'Welcome back, ' + (u.name || 'coffee lover').split(' ')[0] + '. Your details are filled in. Just choose how to pay.';
}

/* Delivery and payment choices update the summary. The card fields show only for card payment. */
form.addEventListener('change', function (e) {
  if (e.target.name === 'delivery') { state.delivery = e.target.value; render(); }
  if (e.target.name === 'pay') {
    state.pay = e.target.value;
    $('cardBox').hidden = state.pay !== 'card';
    if (state.pay !== 'card') ['cardnum', 'exp', 'cvc'].forEach(function (n) { showError(form.elements[n], ''); });
    render();
  }
});

/* Rules for every field. Each rule returns a warning message, or an empty text when the value is fine. */
function expiryError(v) {
  if (!/^\d{2}\/\d{2}$/.test(v)) return 'Enter the expiry date as MM/YY.';
  var m = +v.slice(0, 2), y = 2000 + (+v.slice(3)), now = new Date();
  var cy = now.getFullYear(), cm = now.getMonth() + 1;
  if (m < 1 || m > 12) return 'The month must be between 01 and 12.';
  if (y > cy + 20) return 'Please check the year. It is too far ahead.';
  if (y < cy || (y === cy && m < cm)) return 'This card has expired.';
  return '';
}
var RULES = {
  name: function (v) { return v.length >= 2 ? '' : 'Please enter your full name.'; },
  phone: function (v) { var d = v.replace(/\D/g, '').length; return (d >= 8 && d <= 15) ? '' : 'Enter a valid phone number.'; },
  email: function (v) { return /^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email address.'; },
  address: function (v) { return v.length >= 5 ? '' : 'Please enter your street address.'; },
  city: function (v) { return v.length >= 2 ? '' : 'Please enter your city.'; },
  zip: function (v) { return v.length >= 3 ? '' : 'Please enter your postal code.'; },
  cardnum: function (v) { return v.replace(/\s/g, '').length === 16 ? '' : 'The card number must be 16 digits.'; },
  exp: expiryError,
  cvc: function (v) { return /^\d{3}$/.test(v) ? '' : 'The CVC must be exactly 3 digits.'; }
};

/* A small warning line sits under each field */
function showError(f, msg) {
  f.classList.toggle('bad', !!msg);
  f.parentNode.querySelector('.err').textContent = msg;
}
function check(n) {
  var f = form.elements[n], msg = RULES[n](f.value.trim());
  showError(f, msg);
  return !msg;
}
Object.keys(RULES).forEach(function (n) {
  var f = form.elements[n], s = document.createElement('small');
  s.className = 'err'; s.setAttribute('role', 'alert');
  f.parentNode.appendChild(s);
  f.addEventListener('blur', function () { if (f.value.trim() !== '' || f.classList.contains('bad')) check(n); });
  f.addEventListener('input', function () { if (f.classList.contains('bad')) check(n); });
});

/* Typing limits: card number digits only, expiry with a valid first digit, CVC three digits only */
form.elements.cardnum.addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
});
form.elements.exp.addEventListener('input', function () {
  var d = this.value.replace(/\D/g, '').slice(0, 4);
  if (d.length === 1 && d > '1') d = '0' + d;
  this.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  if (this.value.length === 5) check('exp');
});
form.elements.cvc.addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 3);
});
form.elements.phone.addEventListener('input', function () {
  this.value = this.value.replace(/[^\d+\s()\-]/g, '');
});

/* Validate, confirm the order and reset */
form.addEventListener('submit', function (e) {
  e.preventDefault();
  var msg = $('formMsg');
  if (!state.items.length) { toast('Your cart is empty'); return; }
  var fields = ['name', 'phone', 'email', 'address', 'city', 'zip'];
  if (state.pay === 'card') fields = fields.concat(['cardnum', 'exp', 'cvc']);
  var firstBad = null;
  fields.forEach(function (n) {
    if (!check(n) && !firstBad) firstBad = form.elements[n];
  });
  if (firstBad) {
    msg.textContent = 'Please fix the highlighted fields.'; msg.className = 'msg bad';
    firstBad.focus();
    return;
  }
  if (!state.pay) { msg.textContent = 'Please choose how you would like to pay.'; msg.className = 'msg bad'; return; }
  msg.textContent = '';
  var t = totals(), ref = 'CL' + Math.floor(100000 + Math.random() * 900000);
  $('doneMsg').textContent = 'Thank you, ' + form.elements.name.value.trim().split(' ')[0] + '. Order ' + ref +
    ' totals ' + money(t.total) + '. Your beans will be roasted fresh and sent to ' + form.elements.city.value.trim() + '.';
  closeDrawer();
  $('done').hidden = false;
  state.items = []; state.promo = null; state.delivery = 'standard'; state.pay = null;
  form.reset(); $('cardBox').hidden = true; $('promo').value = ''; $('promoMsg').textContent = '';
  Object.keys(RULES).forEach(function (n) { showError(form.elements[n], ''); });
  render();
});

/* Suggestions: only roasts that are not in the cart yet, rebuilt on every cart update */
function renderSuggest() {
  var inCart = state.items.map(function (it) { return it.id; });
  var left = PRODUCTS.filter(function (p) { return inCart.indexOf(p.id) === -1; });
  $('more').hidden = left.length === 0;
  $('suggest').innerHTML = left.map(function (p) {
    return '<div class="pick"><img src="' + bag(p.color) + '" alt="' + p.name + '"><h3>' + p.name + '</h3>' +
      '<p>' + p.roast + ' · from ' + money(p.price) + '</p><button class="btn" data-add="' + p.id + '">Add to cart</button></div>';
  }).join('');
}
$('suggest').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-add]');
  if (!b) return;
  var id = +b.dataset.add;
  var found = state.items.filter(function (it) { return it.id === id && it.size === 250 && it.grind === 'Whole beans'; })[0];
  if (found) found.qty = Math.min(20, found.qty + 1);
  else state.items.push({id: id, size: 250, grind: 'Whole beans', qty: 1});
  toast(product(id).name + ' added to your cart');
  render();
});

/* Theme toggle, light and dark, remembered between visits */
var root = document.documentElement, themeBtn = $('theme');
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === 'dark' ? '☀' : '☾';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
var savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
setTheme(savedTheme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeBtn.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });

/* Show the customer first name in the navbar when someone is registered */
var who = getUser();
if (who && who.name) { $('account').textContent = who.name.split(' ')[0]; }

/* Start up */
load();
state.pay = null;
form.elements.delivery.value = state.delivery || 'standard';
state.promo = null;
$('promo').value = '';
render();
