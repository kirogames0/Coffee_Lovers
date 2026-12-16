/* api.js | The only place that talks to the back end. Every page loads this file, then calls API.xxx().
   Served by Express (http://localhost:5000) it uses relative URLs. Opened from another origin
   (Live Server, file://) it falls back to http://localhost:5000. Change API_FALLBACK if you use another PORT. */
var API = (function () {
  var API_FALLBACK = 'http://localhost:5000';
  var base = (location.protocol === 'file:' || (location.port && location.port !== '5000')) ? API_FALLBACK : '';

  function request(method, path, body) {
    var opts = {method: method, headers: {}};
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(base + path, opts).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) {
          // The server always answers errors as { error: { status, message, details? } }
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

  /* A readable message for the screen, including the field errors the server sends with a 400 */
  function errorText(err) {
    var msg = err && err.message ? err.message : 'Something went wrong.';
    if (err && err.details && err.details.length) {
      msg += ': ' + err.details.map(function (d) { return d.message; }).join(' ');
    }
    return msg;
  }

  /* Escape text from the database before it goes into innerHTML */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }

  /* Normalize product image values from MongoDB and the product form. */
  function imageUrl(image, prefix) {
    var value = String(image == null ? '' : image).trim();
    if (!value) return prefix + 'default.jpg';
    if (/^(data:|https?:\/\/|\/)/i.test(value)) return value;
    value = value.replace(/\\/g, '/').replace(/^\.?\//, '');
    var parts = value.split('/');
    return prefix + encodeURIComponent(parts[parts.length - 1]);
  }

  return {
    errorText: errorText,
    esc: esc,
    imageUrl: imageUrl,
    /* Products: query is optional, e.g. {roast: 'Light roast', inStock: true} */
    getProducts: function (query) {
      var qs = Object.keys(query || {}).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(query[k]); }).join('&');
      return request('GET', '/api/products' + (qs ? '?' + qs : ''));
    },
    getProduct: function (id) { return request('GET', '/api/products/' + encodeURIComponent(id)); },
    createProduct: function (data) { return request('POST', '/api/products', data); },
    updateProduct: function (id, data) { return request('PUT', '/api/products/' + encodeURIComponent(id), data); },
    deleteProduct: function (id) { return request('DELETE', '/api/products/' + encodeURIComponent(id)); },
    /* Orders (second collection) */
    getOrders: function () { return request('GET', '/api/orders'); },
    createOrder: function (data) { return request('POST', '/api/orders', data); },
    /* Accounts */
    register: function (data) { return request('POST', '/api/users/register', data); },
    login: function (data) { return request('POST', '/api/users/login', data); }
  };
})();
