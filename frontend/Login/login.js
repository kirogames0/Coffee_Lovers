
function $(id) { return document.getElementById(id); }

/* ---------- Same helpers as the products page ---------- */
function readCart() {
  try {
    var raw = localStorage.getItem('coffeeCart');
    if (raw) { var s = JSON.parse(raw); if (s && s.items) return s; }
  } catch (e) {}
  return {items: [], delivery: 'standard', pay: null};
}
function updateBadge() {
  $('count').textContent = readCart().items.reduce(function (n, it) { return n + it.qty; }, 0);
}

var toastTimer;
function toast(msg) {
  var el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
}

var root = document.documentElement, themeBtn = $('theme');
function setTheme(t) {
  root.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀' : '☾';
  try { localStorage.setItem('theme', t); } catch (e) {}
}
var savedTheme = null;
try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
setTheme(savedTheme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeBtn.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });

/* ---------- Signed-in user (accounts themselves live in MongoDB, see /api/users) ---------- */
function getUser() {
  try { var u = JSON.parse(localStorage.getItem('coffeeUser')); return u && u.name ? u : null; } catch (e) { return null; }
}
function setUser(u) { try { localStorage.setItem('coffeeUser', JSON.stringify(u)); } catch (e) {} }
function clearUser() { try { localStorage.removeItem('coffeeUser'); } catch (e) {} }

/* ---------- Validation helpers ---------- */
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setErr(inputId, errId, msg) {
  var input = $(inputId), err = $(errId);
  err.textContent = msg || '';
  if (input) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
  return !msg;
}
function clearErrors(form) {
  [].forEach.call(form.querySelectorAll('.err'), function (e) { e.textContent = ''; });
  [].forEach.call(form.querySelectorAll('input'), function (i) { i.removeAttribute('aria-invalid'); });
}
function strength(pw) {
  var s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw ? Math.max(1, s) : 0;
}

/* ---------- Tabs ---------- */
var forms = {login: $('loginForm'), register: $('regForm')};
var banner = {
  login:    ['Welcome back', 'Sign in to your account', 'Track your orders, save your favourite roast and check out faster.'],
  register: ['Join us', 'Create your account', 'Get fresh roasted coffee delivered and keep all your orders in one place.']
};
function show(name) {
  if (!forms[name]) name = 'login';
  Object.keys(forms).forEach(function (k) { forms[k].hidden = k !== name; });
  [].forEach.call(document.querySelectorAll('.tab'), function (t) {
    var on = t.dataset.tab === name;
    t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
  });
  $('bannerLabel').textContent = banner[name][0];
  $('bannerTitle').textContent = banner[name][1];
  $('bannerText').textContent = banner[name][2];
  try { history.replaceState(null, '', '#' + name); } catch (e) {}
}
document.querySelector('.tabs').addEventListener('click', function (e) {
  var t = e.target.closest('.tab'); if (t) show(t.dataset.tab);
});
document.addEventListener('click', function (e) {
  var g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); show(g.dataset.go); }
});
/* Arrow keys move between tabs */
document.querySelector('.tabs').addEventListener('keydown', function (e) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  var next = document.querySelector('.tab:not(.on)'); next.focus(); show(next.dataset.tab);
});

/* ---------- Show / hide password ---------- */
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-eye]'); if (!b) return;
  var input = $(b.dataset.eye), isPw = input.type === 'password';
  input.type = isPw ? 'text' : 'password';
  b.textContent = isPw ? 'Hide' : 'Show';
  b.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
});

/* ---------- Password strength meter ---------- */
var labels = ['Use 8+ characters with letters and numbers.', 'Weak', 'Okay', 'Good', 'Strong'];
$('rPass').addEventListener('input', function () {
  var s = strength(this.value);
  document.querySelector('.meter').dataset.s = s;
  $('rStrength').textContent = labels[s];
});

/* ---------- Where to go after signing in ---------- */
function goNext() {
  var next = '../index.html';
  try {
    var q = new URLSearchParams(location.search).get('next');
    if (q === '../Cart/cart.html?checkout=1' || (q && /^[\w./-]+$/.test(q) && q.indexOf('..') !== 0)) next = q;
  } catch (e) {}
  setTimeout(function () { location.href = next; }, 1000);
}

/* ---------- Register ---------- */
forms.register.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = forms.register; clearErrors(f);
  var name = $('rName').value.trim(), email = $('rEmail').value.trim().toLowerCase();
  var phone = $('rPhone').value.trim(), address = $('rAddress').value.trim();
  var city = $('rCity').value.trim(), zip = $('rZip').value.trim();
  var pw = $('rPass').value, pw2 = $('rPass2').value;

  var ok = true;
  ok = setErr('rName', 'rNameErr', name.length < 2 ? 'Please enter your full name.' : '') && ok;
  ok = setErr('rEmail', 'rEmailErr', !EMAIL_RE.test(email) ? 'Please enter a valid email address.' : '') && ok;
  ok = setErr('rPhone', 'rPhoneErr', phone.replace(/\D/g, '').length < 8 ? 'Enter a phone number with at least 8 digits.' : '') && ok;
  ok = setErr('rAddress', 'rAddressErr', address.length < 5 ? 'Please enter your street address.' : '') && ok;
  ok = setErr('rCity', 'rCityErr', city.length < 2 ? 'Please enter your city.' : '') && ok;
  ok = setErr('rZip', 'rZipErr', /^\d{3,}$/.test(zip) ? '' : 'Enter a postal code using at least 3 digits.') && ok;
  ok = setErr('rPass', 'rPassErr', pw.length < 8 ? 'Password must be at least 8 characters.' :
    (!/\d/.test(pw) || !/[A-Za-z]/.test(pw)) ? 'Use both letters and numbers.' : '') && ok;
  ok = setErr('rPass2', 'rPass2Err', pw2 !== pw ? 'Passwords do not match.' : '') && ok;
  if (!$('terms').checked) { $('termsErr').textContent = 'Please accept the terms to continue.'; ok = false; }
  if (!ok) { var bad = f.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }

  var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  API.register({name: name, email: email, phone: phone, address: address, city: city, zip: zip, password: pw}).then(function (u) {
    setUser({name: u.name, email: u.email, phone: u.phone, address: u.address, city: u.city, zip: u.zip});
    toast('Welcome, ' + u.name.split(' ')[0] + '! Your account is ready.');
    $('account').textContent = u.name.split(' ')[0];
    goNext();
  }).catch(function (err) {
    btn.disabled = false;
    if (err.status === 409) { setErr('rEmail', 'rEmailErr', 'An account with this email already exists. Try logging in.'); $('rEmail').focus(); }
    else $('termsErr').textContent = API.errorText(err);
  });
});

$('rZip').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '');
});

/* ---------- Login ---------- */
forms.login.addEventListener('submit', function (e) {
  e.preventDefault();
  var f = forms.login; clearErrors(f);
  var email = $('lEmail').value.trim().toLowerCase(), pw = $('lPass').value;

  var ok = true;
  ok = setErr('lEmail', 'lEmailErr', !EMAIL_RE.test(email) ? 'Please enter a valid email address.' : '') && ok;
  ok = setErr('lPass', 'lPassErr', !pw ? 'Please enter your password.' : '') && ok;
  if (!ok) { var bad = f.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }

  var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  API.login({email: email, password: pw}).then(function (u) {
    setUser({name: u.name, email: u.email, phone: u.phone, address: u.address, city: u.city, zip: u.zip});
    toast('Welcome back, ' + u.name.split(' ')[0] + '!');
    $('account').textContent = u.name.split(' ')[0];
    goNext();
  }).catch(function (err) {
    btn.disabled = false;
    $('lFormErr').textContent = err.status === 401 ? 'Email or password is incorrect.' : API.errorText(err);
  });
});

$('forgot').addEventListener('click', function (e) {
  e.preventDefault();
  toast('Password reset is not available yet.');
});

/* ---------- Already signed in? ---------- */
function showSignedState() {
  var u = getUser();
  $('signed').hidden = !u; $('forms').hidden = !!u;
  if (u) {
    $('signedName').textContent = u.name.split(' ')[0];
    $('signedEmail').textContent = u.email;
    $('bannerLabel').textContent = 'My account';
    $('bannerTitle').textContent = 'Hello, ' + u.name.split(' ')[0];
    $('bannerText').textContent = 'You are signed in and ready to order.';
    $('account').textContent = u.name.split(' ')[0];
  }
}
$('logout').addEventListener('click', function () {
  clearUser(); $('account').textContent = 'Login';
  showSignedState(); show('login'); toast('You have been logged out.');
});

showSignedState();
if (!getUser()) show(location.hash === '#register' ? 'register' : 'login');
updateBadge();
