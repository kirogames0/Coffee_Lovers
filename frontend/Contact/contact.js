/* Contact page: theme toggle, navbar state and the contact form (front-end demo, nothing is sent to a server). */
function $(id) { return document.getElementById(id); }

/* ---------- Navbar: theme, cart badge, account name (same behaviour as the other pages) ---------- */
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
  var cart = JSON.parse(localStorage.getItem('coffeeCart'));
  if (cart && cart.items) $('count').textContent = cart.items.reduce(function (n, it) { return n + (+it.qty || 0); }, 0);
} catch (e) {}
try {
  var who = JSON.parse(localStorage.getItem('coffeeUser'));
  if (who && who.name) $('account').textContent = who.name.split(' ')[0];
} catch (e) {}

/* ---------- Contact form ---------- */
var form = $('contactForm');
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var RULES = {
  name: function (v) { return v.length < 2 ? 'Please enter your name.' : ''; },
  email: function (v) { return !EMAIL_RE.test(v) ? 'Please enter a valid email address.' : ''; },
  subject: function (v) { return !v ? 'Please choose a subject.' : ''; },
  message: function (v) { return v.length < 10 ? 'Please write at least 10 characters.' : ''; }
};

function check(name) {
  var input = form.elements[name], msg = RULES[name](input.value.trim());
  $(name + 'Error').textContent = msg;
  input.classList.toggle('invalid', !!msg);
  if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  return !msg;
}

Object.keys(RULES).forEach(function (n) {
  form.elements[n].addEventListener('blur', function () { check(n); });
  form.elements[n].addEventListener('input', function () { if (form.elements[n].classList.contains('invalid')) check(n); });
});

form.addEventListener('submit', function (e) {
  e.preventDefault();
  var status = $('formStatus'), firstBad = null;
  Object.keys(RULES).forEach(function (n) { if (!check(n) && !firstBad) firstBad = form.elements[n]; });
  if (firstBad) {
    status.textContent = 'Please fix the highlighted fields.'; status.className = 'error';
    firstBad.focus(); return;
  }
  status.textContent = 'Thank you, ' + form.elements.name.value.trim().split(' ')[0] + '. Your message has been received. We will reply by email soon.';
  status.className = 'success';
  form.reset();
});
