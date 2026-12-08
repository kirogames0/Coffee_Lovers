/* =========================================================
   main.js | Theme support, FAQ accordion, and testimonials carousel
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var forcedTheme = new URLSearchParams(window.location.search).get('theme');
  var hasForcedTheme = forcedTheme === 'dark' || forcedTheme === 'light';

  function setTheme(theme, savePreference) {
    var cleanTheme = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', cleanTheme);
    if (savePreference) {
      try { localStorage.setItem('coffee-lovers-theme', cleanTheme); } catch (error) { /* Storage can be unavailable in private browsing. */ }
    }
  }

  // Allow the browser theme to update live unless a query string forces a theme.
  if (media && !hasForcedTheme) {
    var onSystemThemeChange = function (event) {
      var savedTheme = null;
      try { savedTheme = localStorage.getItem('coffee-lovers-theme'); } catch (error) { /* Ignore storage errors. */ }
      if (savedTheme !== 'dark' && savedTheme !== 'light') {
        setTheme(event.matches ? 'dark' : 'light', false);
      }
    };
    if (media.addEventListener) media.addEventListener('change', onSystemThemeChange);
    else if (media.addListener) media.addListener(onSystemThemeChange);
  }

  window.setLandingTheme = setTheme;

  function initFaq() {
    var rows = Array.prototype.slice.call(document.querySelectorAll('.faq__row'));
    rows.forEach(function (row) {
      var button = row.querySelector('.faq__q');
      if (!button) return;
      button.addEventListener('click', function () {
        var shouldOpen = !row.classList.contains('is-open');
        rows.forEach(function (item) {
          item.classList.remove('is-open');
          var itemButton = item.querySelector('.faq__q');
          if (itemButton) itemButton.setAttribute('aria-expanded', 'false');
        });
        if (shouldOpen) {
          row.classList.add('is-open');
          button.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function initTestimonials() {
    var reviews = [
      [
        { name: 'Maya', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'A lovely, balanced roast with a rich aroma. It has quickly become part of my morning routine.' },
        { name: 'Omar', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'The coffee tastes fresh, and I really enjoyed discovering beans from different origins.' }
      ],
      [
        { name: 'Nour', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'The flavor notes are clear and smooth. It is easy to find a coffee that suits my taste.' },
        { name: 'Adam', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'Thoughtful packaging and a great selection make choosing my next bag simple.' }
      ],
      [
        { name: 'Stephen', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'The beans arrived fresh, the aroma was incredible, and the flavor was beautifully balanced.' },
        { name: 'Robert', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'The care in the roast and the thoughtful selection made every cup feel special.' }
      ],
      [
        { name: 'Salma', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'I found a new favorite for filter coffee. The cup is smooth, fragrant, and satisfying.' },
        { name: 'Youssef', meta: 'Coffee Lover', ago: 'Customer feedback', text: 'A helpful way to explore different coffee origins and enjoy something new at home.' }
      ]
    ];

    var cards = Array.prototype.slice.call(document.querySelectorAll('.tcard'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
    var previous = document.querySelector('.t__arrow--prev');
    var next = document.querySelector('.t__arrow--next');
    var current = 2; // The Figma reference starts with the third pair of cards.

    if (cards.length !== 2 || dots.length === 0 || !previous || !next) return;

    function showReviewPage(index) {
      current = (index + reviews.length) % reviews.length;
      cards.forEach(function (card, cardIndex) {
        var review = reviews[current][cardIndex];
        var name = card.querySelector('.tcard__name');
        var meta = card.querySelector('.tcard__meta');
        var ago = card.querySelector('.tcard__ago');
        var text = card.querySelector('.tcard__txt');
        if (name) name.textContent = review.name;
        if (meta) {
          var spans = meta.querySelectorAll('span, b');
          if (spans[0]) spans[0].textContent = review.meta;
          if (spans[1]) spans[1].textContent = 'Sample review';
        }
        if (ago) ago.textContent = review.ago;
        if (text) text.textContent = review.text;
      });

      dots.forEach(function (dot, dotIndex) {
        var active = dotIndex === current;
        dot.classList.toggle('dot--on', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    previous.addEventListener('click', function () { showReviewPage(current - 1); });
    next.addEventListener('click', function () { showReviewPage(current + 1); });
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () { showReviewPage(dotIndex); });
    });
    showReviewPage(current);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFaq();
    initTestimonials();
  });
})();
