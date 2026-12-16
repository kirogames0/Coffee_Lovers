/* Manage page: add, edit and delete products, and follow orders, all through the API (see ../js/api.js).
   $, money and initShell() come from ../Products/catalog.js. */
   /* Order helpers. Added here so ../js/api.js (a teammate's file) stays untouched. */
(function () {
  var base = (location.protocol === 'file:' || (location.port && location.port !== '5000')) ? 'http://localhost:5000' : '';
  function call(method, path, body) {
    var opts = {method: method, headers: {}};
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(base + path, opts).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) {
          var info = (data && data.error) || {};
          var err = new Error(info.message || 'Request failed (' + res.status + ')');
          err.status = res.status; err.details = info.details;
          throw err;
        }
        return data;
      });
    }, function () {
      var err = new Error('Cannot reach the server. Start it with "npm run dev" inside backend/.');
      err.status = 0;
      throw err;
    });
  }
  if (!API.updateOrder) API.updateOrder = function (id, data) { return call('PUT', '/api/orders/' + encodeURIComponent(id), data); };
  if (!API.deleteOrder) API.deleteOrder = function (id) { return call('DELETE', '/api/orders/' + encodeURIComponent(id)); };
})();
var ROASTS = ['Light roast', 'Medium roast', 'Medium dark roast', 'Dark roast'];
/* Allowed order status changes. Mirrors NEXT in backend/routes/orders.js */
var NEXT = {pending: ['confirmed', 'cancelled'], confirmed: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: []};

var products = [];
var editingId = null;
var pform = $('pform');
var E = API.esc;

initShell();

/* Message line under the tabs */
var msgTimer;
function say(text, ok) {
  var m = $('msg');
  m.textContent = text;
  m.className = 'msg ' + (ok ? 'ok' : 'bad');
  clearTimeout(msgTimer);
  if (ok) msgTimer = setTimeout(function () { m.textContent = ''; }, 3500);
}

/* Roast dropdowns (form and filter) */
ROASTS.forEach(function (r) {
  $('roastField').insertAdjacentHTML('beforeend', '<option>' + r + '</option>');
  $('fRoast').insertAdjacentHTML('beforeend', '<option>' + r + '</option>');
});

/* Tabs */
document.querySelector('.filters').addEventListener('click', function (e) {
  var t = e.target.closest('[data-tab]');
  if (!t) return;
  var orders = t.dataset.tab === 'orders';
  $('productsPane').hidden = orders;
  $('ordersPane').hidden = !orders;
  $('tabProducts').classList.toggle('on', !orders);
  $('tabOrders').classList.toggle('on', orders);
  $('tabProducts').setAttribute('aria-selected', String(!orders));
  $('tabOrders').setAttribute('aria-selected', String(orders));
  $('msg').textContent = '';
  if (orders) loadOrders();
});

/* ---------------- PRODUCTS ---------------- */
function loadProducts() {
  var q = {};
  if ($('fRoast').value) q.roast = $('fRoast').value;
  if ($('fStock').value) q.inStock = $('fStock').value;
  return API.getProducts(q).then(function (list) {
    products = list;
    renderProducts();
  }).catch(function (err) {
    $('pBody').innerHTML = '<tr><td colspan="6" class="state bad">' + E(API.errorText(err)) + ' <button class="mini" type="button" id="retryP">Try again</button></td></tr>';
  });
}

function renderProducts() {
  $('pCount').textContent = products.length + (products.length === 1 ? ' product' : ' products');
  if (!products.length) {
    $('pBody').innerHTML = '<tr><td colspan="6" class="state">No products match. Add one with the form above.</td></tr>';
    return;
  }
  $('pBody').innerHTML = products.map(function (p) {
    return '<tr data-id="' + E(p._id) + '">' +
      '<td><b>' + E(p.name) + '</b>' + (p.tag ? '<small>' + E(p.tag) + '</small>' : '') + '</td>' +
      '<td>' + E(p.origin) + '</td>' +
      '<td>' + E(p.roast) + '<small>Level ' + p.level + ' of 5</small></td>' +
      '<td class="num">' + money(p.price) + '</td>' +
      '<td><span class="badge ' + (p.inStock === false ? 'out">Out of stock' : 'in">In stock') + '</span></td>' +
      '<td><div class="row-actions"><button class="mini" type="button" data-a="edit">Edit</button>' +
      '<button class="mini danger" type="button" data-a="del">Delete</button></div></td></tr>';
  }).join('');
}

$('fRoast').addEventListener('change', loadProducts);
$('fStock').addEventListener('change', loadProducts);

function resetForm() {
  editingId = null;
  pform.reset();
  pform.elements.inStock.checked = true;
  pform.classList.remove('editing');
  $('formTitle').textContent = 'Add a product';
  $('saveBtn').textContent = 'Add product';
  $('cancelBtn').hidden = true;
}

function startEdit(p) {
  editingId = p._id;
  pform.elements.name.value = p.name;
  pform.elements.origin.value = p.origin;
  pform.elements.roast.value = p.roast;
  pform.elements.level.value = p.level;
  pform.elements.price.value = p.price;
  pform.elements.image.value = p.image || '';
  pform.elements.tag.value = p.tag || '';
  pform.elements.notes.value = (p.notes || []).join(', ');
  pform.elements.desc.value = p.desc;
  pform.elements.inStock.checked = p.inStock !== false;
  pform.classList.add('editing');
  $('formTitle').textContent = 'Edit ' + p.name;
  $('saveBtn').textContent = 'Save changes';
  $('cancelBtn').hidden = false;
  pform.scrollIntoView({behavior: 'smooth', block: 'start'});
  pform.elements.name.focus();
}

$('cancelBtn').addEventListener('click', resetForm);

$('pBody').addEventListener('click', function (e) {
  if (e.target.id === 'retryP') { loadProducts(); return; }
  var b = e.target.closest('button[data-a]');
  if (!b) return;
  var id = b.closest('tr').dataset.id;
  var p = products.filter(function (x) { return x._id === id; })[0];
  if (!p) return;
  if (b.dataset.a === 'edit') { startEdit(p); return; }
  if (!confirm('Delete "' + p.name + '"? This cannot be undone.')) return;
  b.disabled = true;
  API.deleteProduct(id).then(function () {
    if (editingId === id) resetForm();
    say('"' + p.name + '" was deleted.', true);
    return loadProducts();
  }).catch(function (err) {
    b.disabled = false;
    say(API.errorText(err), false);   // 400 bad id, 404 already deleted
    if (err.status === 404) loadProducts();
  });
});

pform.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = pform.elements;
  var data = {
    name: f.name.value.trim(),
    origin: f.origin.value.trim(),
    roast: f.roast.value,
    level: Number(f.level.value),
    price: Number(f.price.value),
    tag: f.tag.value.trim(),
    notes: f.notes.value.split(',').map(function (n) { return n.trim(); }).filter(Boolean),
    desc: f.desc.value.trim(),
    inStock: f.inStock.checked
  };
  var img = f.image.value.trim();
  if (img) data.image = img; else if (editingId) data.image = 'default.jpg';

  // Quick checks so the person gets an answer before the request. The server checks everything again.
  if (!data.name || !data.origin || !f.level.value || !f.price.value || !data.desc) {
    say('Please fill in name, origin, roast level, price and description.', false); return;
  }
  if (data.level < 1 || data.level > 5 || Math.floor(data.level) !== data.level) { say('Roast level must be a whole number from 1 to 5.', false); return; }
  if (data.price < 0) { say('Price cannot be negative.', false); return; }
  if (data.desc.length < 10) { say('The description needs at least 10 characters.', false); return; }

  var btn = $('saveBtn'), label = btn.textContent, wasEditing = !!editingId;
  btn.disabled = true; btn.textContent = 'Saving…';
  var req = wasEditing ? API.updateProduct(editingId, data) : API.createProduct(data);
  req.then(function (saved) {
    say('"' + saved.name + '" was ' + (wasEditing ? 'updated.' : 'added.'), true);
    resetForm();
    return loadProducts();
  }).catch(function (err) {
    say(API.errorText(err), false);   // 400 invalid field, 404 product gone, 409 name already used
  }).then(function () {
    btn.disabled = false;
    if (btn.textContent === 'Saving…') btn.textContent = label;
  });
});

/* ---------------- ORDERS ---------------- */
var orders = [];
function loadOrders() {
  return API.getOrders().then(function (list) {
    orders = list;
    renderOrders();
  }).catch(function (err) {
    $('oBody').innerHTML = '<tr><td colspan="7" class="state bad">' + E(API.errorText(err)) + ' <button class="mini" type="button" id="retryO">Try again</button></td></tr>';
  });
}

function renderOrders() {
  if (!orders.length) {
    $('oBody').innerHTML = '<tr><td colspan="7" class="state">No orders yet. They appear here after a customer checks out.</td></tr>';
    return;
  }
  $('oBody').innerHTML = orders.map(function (o) {
    var opts = [o.status].concat(NEXT[o.status] || []).map(function (s) {
      return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>';
    }).join('');
    var qty = (o.items || []).reduce(function (n, it) { return n + it.qty; }, 0);
    var canDelete = o.status === 'pending' || o.status === 'cancelled';
    return '<tr data-id="' + E(o._id) + '">' +
      '<td><b>' + E(o.reference) + '</b><small>' + new Date(o.createdAt).toLocaleDateString() + '</small></td>' +
      '<td>' + E(o.customer.name) + '<small>' + E(o.customer.email) + '</small><small>' + E(o.customer.phone) + '</small><small>' + E(o.customer.address) + '</small></td>' +
      '<td>' + E(o.customer.city) + '</td>' +
      '<td>' + qty + '</td>' +
      '<td class="num">' + money(o.total || 0) + '<small>' + (o.payment === 'cod' ? 'Cash on delivery' : 'Card payment') + '</small></td>' +
      '<td><select data-k="status" aria-label="Status of order ' + E(o.reference) + '"' + (opts.indexOf('<option', opts.indexOf('</option>')) === -1 ? ' disabled' : '') + '>' + opts + '</select></td>' +
      '<td><div class="row-actions"><button class="mini danger" type="button" data-a="del"' + (canDelete ? '' : ' disabled title="Only pending or cancelled orders can be deleted"') + '>Delete</button></div></td></tr>';
  }).join('');
}

$('oBody').addEventListener('change', function (e) {
  var s = e.target.closest('select[data-k=status]');
  if (!s) return;
  var id = s.closest('tr').dataset.id;
  s.disabled = true;
  API.updateOrder(id, {status: s.value}).then(function (o) {
    say('Order ' + o.reference + ' is now ' + o.status + '.', true);
  }).catch(function (err) {
    say(API.errorText(err), false);   // 409 = that change is not allowed
  }).then(loadOrders);
});

$('oBody').addEventListener('click', function (e) {
  if (e.target.id === 'retryO') { loadOrders(); return; }
  var b = e.target.closest('button[data-a=del]');
  if (!b || b.disabled) return;
  var id = b.closest('tr').dataset.id;
  var o = orders.filter(function (x) { return x._id === id; })[0];
  if (!o || !confirm('Delete order ' + o.reference + '? This cannot be undone.')) return;
  b.disabled = true;
  API.deleteOrder(id).then(function (r) {
    say('Order ' + r.reference + ' was deleted.', true);
  }).catch(function (err) {
    say(API.errorText(err), false);
  }).then(loadOrders);
});

loadProducts();