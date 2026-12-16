/* SVG icon sprite used by the landing page. */
(function () {
  'use strict';
  var sprite = `
    <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true">
      <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6.5 9 5.5 5.5L17.5 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-star" viewBox="0 0 16 16"><path d="M8 .8 10.2 5.3 15.2 6l-3.6 3.5.9 5L8 12.1l-4.5 2.4.9-5L.8 6l5-.7L8 .8Z"/></symbol>
      <symbol id="i-arrow" viewBox="0 0 35 35"><circle cx="17.5" cy="17.5" r="14.2" fill="currentColor"/><path d="M19.5 10.8 12.8 17.5l6.7 6.7M13.2 17.5h9.2" fill="none" stroke="var(--page-bg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-google" viewBox="0 0 23 23"><path fill="#4285F4" d="M21.1 11.7c0-.7-.1-1.4-.2-2.1h-9.7v4h5.5a4.8 4.8 0 0 1-2 3.1v2.6H18c2-1.8 3.1-4.4 3.1-7.6Z"/><path fill="#34A853" d="M11.2 21.5c2.8 0 5.1-.9 6.8-2.4l-3.3-2.6c-.9.6-2.1 1-3.5 1a6.1 6.1 0 0 1-5.8-4.3H2v2.7a10.3 10.3 0 0 0 9.2 5.6Z"/><path fill="#FBBC05" d="M5.4 13.2a6.5 6.5 0 0 1 0-4V6.6H2a10.2 10.2 0 0 0 0 9.2l3.4-2.6Z"/><path fill="#EA4335" d="M11.2 5a5.6 5.6 0 0 1 4 1.6l3-3A10 10 0 0 0 11.2.9 10.3 10.3 0 0 0 2 6.6l3.4 2.6A6.1 6.1 0 0 1 11.2 5Z"/></symbol>
      <symbol id="i-pin" viewBox="0 0 12 16"><path d="M6 15s4.6-5.2 4.6-9A4.6 4.6 0 1 0 1.4 6C1.4 9.8 6 15 6 15Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="6" r="1.5" fill="currentColor"/></symbol>
      <symbol id="i-phone" viewBox="0 0 16 16"><path d="M4 1.5 6.2 4.7 4.9 6.2c.8 1.6 2 2.8 3.6 3.6L10 8.5l3.2 2.2-.7 2.4c-.2.7-.9 1.1-1.6 1C5.6 13.2 2.8 10.4 1.9 5.1c-.1-.7.3-1.4 1-1.6L4 1.5Z" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-linkedin" viewBox="0 0 17 17"><path d="M3.5 6.2v7.5M3.5 3.5v.1M7 13.7V6.2h2.4v1.1c.5-.8 1.3-1.3 2.4-1.3 2 0 2.8 1.2 2.8 3.3v4.4h-2.5V9.8c0-1.1-.2-1.8-1.3-1.8-1.2 0-1.4.9-1.4 1.9v3.8H7Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-instagram" viewBox="0 0 21 21"><rect x="2.3" y="2.3" width="16.4" height="16.4" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10.5" cy="10.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="15.8" cy="5.5" r="1"/></symbol>
      <symbol id="i-fb" viewBox="0 0 11 21"><path d="M7.1 20V11.4h2.9l.5-3.5H7.1V5.7c0-1 .3-1.7 1.8-1.7h1.8V.8C10 .7 8.8.5 7.5.5 4.5.5 2.8 2.3 2.8 5.5v2.4H0v3.5h2.8V20h4.3Z"/></symbol>

      <!-- Coffee-service icons -->
      <symbol id="i-roast" viewBox="0 0 34 34"><path d="M17 3.2c7.3 0 11.2 6 10.2 13.2-.8 6.2-5.2 12-10.2 14.4C12 28.4 7.6 22.6 6.8 16.4 5.8 9.2 9.7 3.2 17 3.2Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11 25c2.9-5.1 7-10 12-15M9.8 16.2c2.2-.7 4.2-1.9 5.8-3.7M15.8 27.1c.3-2.5 1.5-4.8 3.7-6.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></symbol>
      <symbol id="i-delivery" viewBox="0 0 34 34"><path d="M3 8.5h17v14H3zM20 13h6l5 5v4H20z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9" cy="25.2" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="25.5" cy="25.2" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M23 13v5h7" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
      <symbol id="i-repeat" viewBox="0 0 34 34"><path d="M27 11.5A11.5 11.5 0 0 0 7.2 8L4.5 11M4.5 5v6h6M7 22.5A11.5 11.5 0 0 0 26.8 26l2.7-3M29.5 29v-6h-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-gift" viewBox="0 0 34 34"><path d="M4.5 14h25v16h-25zM2.5 9.5h29v5h-29zM17 9.5V30M17 9.2C12.5 10 8 7.5 9 4.5c1.2-3.5 6.1-1.2 8 4.7ZM17 9.2c4.5.8 9-1.7 8-4.7-1.2-3.5-6.1-1.2-8 4.7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-cup" viewBox="0 0 34 34"><path d="M7 10.5h18v11a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7v-11ZM25 13h2.5a3.5 3.5 0 0 1 0 7H25M10 5.5c0 1.5 2 1.5 2 3M17 5.5c0 1.5 2 1.5 2 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-filter" viewBox="0 0 34 34"><path d="M7 5h20l-7.5 10v12l-5 2V15L7 5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M11 10h12M12.5 20h9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></symbol>
      <symbol id="i-bag" viewBox="0 0 34 34"><path d="M8 10h18l2 20H6l2-20ZM12 10c0-3 2-5 5-5s5 2 5 5M11 16h12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M17 19c3 2 3 5 0 7-3-2-3-5 0-7Z" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
      <symbol id="i-guide" viewBox="0 0 34 34"><path d="M4.5 6.5h9a5 5 0 0 1 5 5v17a5 5 0 0 0-5-5h-9zM29.5 6.5h-9a5 5 0 0 0-5 5v17a5 5 0 0 1 5-5h9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
      <symbol id="i-origin" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 17h25M17 4c4 4 5.5 8.3 5.5 13S21 26 17 30M17 4c-4 4-5.5 8.3-5.5 13S13 26 17 30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></symbol>
      <symbol id="i-support" viewBox="0 0 34 34"><path d="M6 18v-2a11 11 0 0 1 22 0v2M6 18h4v8H8a2 2 0 0 1-2-2v-6ZM28 18h-4v8h2a2 2 0 0 0 2-2v-6ZM24 27c-1.5 2-3.7 3-7 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="i-blend" viewBox="0 0 34 34"><path d="M17 4c6.5 0 10 5.2 9 11.5-.8 5.4-4.8 10.5-9 13-4.2-2.5-8.2-7.6-9-13C7 9.2 10.5 4 17 4Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11 25 23 9M12 16c2-.5 3.7-1.7 5-3.2M17 28c.3-2 1.1-3.8 2.6-5.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></symbol>
    </svg>`;

  function injectSprite() {
    if (!document.body || document.getElementById('landing-icon-sprite')) return;
    var wrapper = document.createElement('div');
    wrapper.id = 'landing-icon-sprite';
    wrapper.innerHTML = sprite;
    document.body.insertBefore(wrapper, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectSprite, { once: true });
  } else {
    injectSprite();
  }
})();
