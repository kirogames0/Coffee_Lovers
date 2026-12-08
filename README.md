# Coffee Lovers

Front-end for an online coffee shop. Web Programming, Fall 2026, Phase 1. Plain HTML, CSS and JavaScript, no build step.

## Run it

Open `index.html` in a browser, or serve the folder so everything behaves like a real site:

```
python -m http.server 8000      # then open http://localhost:8000
```

Landing page themes: it follows the system theme, or force one with `index.html?theme=light` / `?theme=dark` (useful for comparing with Figma).

## Structure

```
index.html               Landing page, rebuilt from the Figma file (light and dark)
css/, js/, images/       Landing page assets (variables.css, landing.css, main.js, icons.js)
cover.html, footer-alt.html   Presentation cover and alternate footer (not part of the shop flow)
Products/                Product listing, filters, add to cart
Cart/                    Cart, promo codes, checkout drawer. cart.css is the SHARED stylesheet for the 4 inner pages
Login/                   Login and registration (demo accounts stored in localStorage)
Contact/                 Contact form and FAQ
```

## Rules for everyone

- Inner pages live in their own folder and link to each other with `../Folder/page.html` (home is `../index.html`).
- The landing page must keep matching Figma exactly. Only change its text and pictures, never sizes, colors or positions.
- `Cart/cart.css` holds the shared base styles for Products, Cart, Login and Contact. Page CSS files only add page-specific rules.
- Shared data lives in localStorage: `theme`, `coffeeCart`, `coffeeUser`, `coffeeUsers`. Do not rename them.
- The product catalog is repeated in `Cart/cart.js` and `Products/products.js`. Change both together.
- Promo codes for testing: `BEAN10`, `FREESHIP` (see `Cart/promo-codes.txt`).
