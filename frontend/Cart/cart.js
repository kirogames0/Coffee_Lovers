var PROMOS = {BEAN10: {type: 'percent', value: 0.10, label: 'BEAN10'}, FREESHIP: {type: 'ship', value: 0, label: 'FREESHIP'}};
var FREE_SHIP_AT = 40, SHIP_FEE = 4.99, EXPRESS_FEE = 9.99, COD_FEE = 3.00;

/* State, saved in localStorage when the browser allows it */
var state = {items: [], delivery: 'standard', pay: null, promo: null};
var PRODUCTS = [];   /* loaded from GET /api/products when the page opens */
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
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.items)) return;
    state.items = saved.items.filter(function (it) {
      return product(String(it.id)) && SIZES[+it.size] && GRINDS.indexOf(it.grind) !== -1 && isFinite(+it.qty) && +it.qty > 0;
    }).map(function (it) {
      return {id: String(it.id), size: +it.size, grind: it.grind, qty: Math.max(1, Math.min(20, Math.floor(+it.qty)))};
    });
    state.delivery = saved.delivery === 'express' ? 'express' : 'standard';
    state.pay = saved.pay === 'card' || saved.pay === 'cod' ? saved.pay : null;
  } catch (e) {}
}

/* Helpers */
function money(n) { return '$' + n.toFixed(2); }
function product(id) { return PRODUCTS.filter(function (p) { return p._id === id; })[0]; }
function unit(it) { return product(it.id).price * SIZES[it.size]; }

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
      '<img src="' + API.esc(API.imageUrl(p.image, '../Products/images/')) + '" alt="' + API.esc(p.name) + ' coffee" data-roast="' + API.esc(p.roast) + '">' +
      '<div class="info"><h3>' + API.esc(p.name) + '</h3><div class="origin">' + API.esc(p.origin) + '</div>' +
      '<span class="roast">' + API.esc(p.roast) + '</span>' +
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
function saveCustomerProfile(customer) {
  var user = getUser();
  if (!user) return;
  try {
    localStorage.setItem('coffeeUser', JSON.stringify({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      zip: customer.zip
    }));
  } catch (e) {}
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
  zip: function (v) { return /^\d{3,}$/.test(v) ? '' : 'Enter a postal code using at least 3 digits.'; },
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
form.elements.zip.addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '');
});

/* Validate, confirm the order and reset */
form.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!getUser()) {
    location.href = '../Login/login.html?next=' + encodeURIComponent('../Cart/cart.html?checkout=1');
    return;
  }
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

  /* Send the order to POST /api/orders. The server looks up the prices and works out the totals itself. */
  var btn = form.querySelector('[type=submit]');
  var order = {
    customer: {
      name: form.elements.name.value.trim(), phone: form.elements.phone.value.trim(), email: form.elements.email.value.trim(),
      address: form.elements.address.value.trim(), city: form.elements.city.value.trim(), zip: form.elements.zip.value.trim(),
      notes: form.elements.notes.value.trim()
    },
    items: state.items.map(function (it) { return {productId: it.id, size: it.size, grind: it.grind, qty: it.qty}; }),
    delivery: state.delivery, payment: state.pay, promo: state.promo || undefined
  };
  btn.disabled = true; btn.textContent = 'Placing order…';
  API.createOrder(order).then(function (saved) {
    saveCustomerProfile(order.customer);
    $('doneMsg').textContent = 'Thank you, ' + saved.customer.name.split(' ')[0] + '. Order ' + saved.reference +
      ' totals ' + money(saved.total) + '. Your beans will be roasted fresh and sent to ' + saved.customer.city + '.';
    closeDrawer();
    $('done').hidden = false;
    state.items = []; state.promo = null; state.delivery = 'standard'; state.pay = null;
    form.reset(); $('cardBox').hidden = true; $('promo').value = ''; $('promoMsg').textContent = '';
    Object.keys(RULES).forEach(function (n) { showError(form.elements[n], ''); });
    render();
  }).catch(function (err) {
    // 400 = a field was rejected, 404/409 = a product was removed or is out of stock
    msg.textContent = API.errorText(err); msg.className = 'msg bad';
  }).then(function () {
    btn.disabled = false; btn.textContent = 'Confirm Order';
  });
});

/* Suggestions: only roasts that are not in the cart yet, rebuilt on every cart update */
function renderSuggest() {
  var inCart = state.items.map(function (it) { return it.id; });
  var left = PRODUCTS.filter(function (p) { return inCart.indexOf(p._id) === -1; });
  $('more').hidden = left.length === 0;
  $('suggest').innerHTML = left.map(function (p) {
    var E = API.esc;
    return '<div class="pick"><img src="' + E(API.imageUrl(p.image, '../Products/images/')) + '" alt="' + E(p.name) + ' coffee" data-roast="' + E(p.roast) + '"><h3>' + E(p.name) + '</h3>' +
      '<p>' + E(p.roast) + ' · from ' + money(p.price) + '</p><button class="btn" data-add="' + E(p._id) + '"' + (p.inStock === false ? ' disabled>Out of stock' : '>Add to cart') + '</button></div>';
  }).join('');
}
$('suggest').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-add]');
  if (!b) return;
  var id = b.dataset.add;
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

/* Start up: get the products from the API first, then restore the cart (it only stores product ids) */
function start() {
  load();
  state.pay = null;
  form.elements.delivery.value = state.delivery || 'standard';
  state.promo = null;
  $('promo').value = '';
  render();
  if (getUser() && new URLSearchParams(location.search).get('checkout') === '1' && state.items.length) openDrawer();
}
function boot() {
  $('empty').hidden = true;
  $('items').innerHTML = '<p class="msg">Loading your cart…</p>';
  $('checkout').disabled = true;
  API.getProducts().then(function (list) { PRODUCTS = list; start(); })
    .catch(function (err) {
      $('items').innerHTML = '<p class="msg bad">' + API.esc(API.errorText(err)) + ' <button class="btn" type="button" id="retry">Try again</button></p>';
    });
}
$('items').addEventListener('click', function (e) { if (e.target.id === 'retry') boot(); });
boot();
