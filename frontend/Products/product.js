/* Product details page: product.html?id=<_id>, loaded with GET /api/products/:id */
var current = null;
var id = new URLSearchParams(location.search).get('id');

function showMessage(text, bad) {
  $('detail').innerHTML = '<p class="state' + (bad ? ' bad' : '') + '">' + API.esc(text) + '</p>';
}

initShell();
wireCards($('detail'), function () { return current; });

if (!id) {
  showMessage('No product selected.', true);
} else {
  API.getProduct(id).then(function (p) {
    current = p;
    document.title = p.name + ' | Coffee Lovers';
    $('detail').innerHTML = productCard(p, true);
  }).catch(function (err) {
    // 400 = malformed id, 404 = product does not exist (or was deleted)
    showMessage(err.status === 404 ? 'We could not find that coffee. It may have been removed.' : API.errorText(err), true);
  });
}
