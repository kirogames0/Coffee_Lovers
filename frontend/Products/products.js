/* Products listing: cards come from GET /api/products, the roast chips use the ?roast= filter. */
var PRODUCTS = [];
var filter = 'all', requestNo = 0;

function load() {
  var mine = ++requestNo;                       // ignore a slow answer if the visitor already clicked another chip
  $('grid').innerHTML = '<p class="state">Loading beans…</p>';
  API.getProducts(filter === 'all' ? {} : {roast: filter}).then(function (list) {
    if (mine !== requestNo) return;
    PRODUCTS = list;
    $('grid').innerHTML = list.length ? list.map(function (p) { return productCard(p, false); }).join('')
      : '<p class="state">No beans in this roast yet. Check back soon.</p>';
  }).catch(function (err) {
    if (mine !== requestNo) return;
    $('grid').innerHTML = '<p class="state bad">' + API.esc(API.errorText(err)) + ' <button class="btn" type="button" id="retry">Try again</button></p>';
  });
}

document.querySelector('.filters').addEventListener('click', function (e) {
  var c = e.target.closest('.chip');
  if (!c) return;
  filter = c.dataset.f;
  [].forEach.call(document.querySelectorAll('.chip'), function (b) { b.classList.toggle('on', b === c); });
  load();
});
$('grid').addEventListener('click', function (e) { if (e.target.id === 'retry') load(); });

wireCards($('grid'), function (id) { return PRODUCTS.filter(function (x) { return x._id === id; })[0]; });
initShell();
load();
