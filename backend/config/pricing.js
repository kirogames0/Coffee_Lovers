// Mirrors the rules in frontend/Cart/cart.js. If you change one, change the other.
module.exports = {
  SIZES: { 250: 1, 500: 1.8, 1000: 3.3 },           // price multiplier per bag size (grams)
  GRINDS: ['Whole beans', 'Espresso', 'Moka pot', 'Filter', 'French press'],
  FREE_SHIP_AT: 40,
  SHIP_FEE: 4.99,
  EXPRESS_FEE: 9.99,
  COD_FEE: 3.0,
  PROMOS: { BEAN10: { type: 'percent', value: 0.1 }, FREESHIP: { type: 'ship' } }
};
