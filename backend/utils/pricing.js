const { FREE_SHIP_AT, SHIP_FEE, EXPRESS_FEE, COD_FEE, PROMOS } = require('../config/pricing');

const cents = (n) => Math.round(n * 100) / 100;

// Same math as totals() in the cart page, so the server and the browser always agree.
function computeTotals(subtotal, delivery, payment, promoCode) {
  const promo = promoCode ? PROMOS[promoCode] : null;
  const discount = promo && promo.type === 'percent' ? subtotal * promo.value : 0;
  const net = subtotal - discount;
  const freeShip = promo && promo.type === 'ship';
  const shipping = delivery === 'express' ? EXPRESS_FEE : (net >= FREE_SHIP_AT || freeShip ? 0 : SHIP_FEE);
  const codFee = payment === 'cod' ? COD_FEE : 0;
  return {
    subtotal: cents(subtotal),
    discount: cents(discount),
    shipping: cents(shipping),
    codFee: cents(codFee),
    total: cents(net + shipping + codFee)
  };
}
module.exports = { computeTotals };
