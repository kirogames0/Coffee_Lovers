/* home.js | Landing page: the four origin cards come from GET /api/products.
   The markup is exactly what used to be written by hand in index.html, so the Figma layout is unchanged. */
(function () {
  'use strict';
  var X = [75, 367, 659, 951];                     // left position of each card in the Figma frame

  // Product names start with the origin ("Sumatra Mandheling"), which is what the Figma cards show
  function label(p) { return String(p.name).split(' ')[0]; }

  function render(section, products) {
    // Feature the coffees that have a photo first, then fill up to four
    var withPhoto = products.filter(function (p) { return p.image && p.image !== 'default.jpg'; });
    var rest = products.filter(function (p) { return withPhoto.indexOf(p) === -1; });
    section.innerHTML = withPhoto.concat(rest).slice(0, 4)
      .sort(function (a, b) { return label(a).localeCompare(label(b)); })   // A to Z, as in the Figma frame
      .map(function (p, i) {
      var name = API.esc(p.name), place = API.esc(label(p));
      return '<a class="card a" style="--x:' + X[i] + 'px;--ov:var(--ov-card-' + (i + 1) + ')" href="Products/product.html?id=' + encodeURIComponent(p._id) + '" aria-label="Explore ' + name + '">' +
        '<img src="' + API.esc(API.imageUrl(p.image, 'Products/images/')) + '" alt="' + name + ' coffee beans" width="254" height="373">' +
        '<span class="card__shade" aria-hidden="true"></span><span class="card__caption hd">' + place + '</span></a>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var section = document.getElementById('cards');
    if (!section) return;
    API.getProducts().then(function (products) { render(section, products); })
      .catch(function (err) { console.warn('Could not load the coffee cards:', err.message); });
  });
})();
