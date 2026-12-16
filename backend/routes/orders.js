// Task 4: second collection (orders) with full CRUD.
const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const validateId = require('../middleware/validateId');
const HttpError = require('../utils/httpError');
const { SIZES, PROMOS } = require('../config/pricing');
const { computeTotals } = require('../utils/pricing');
const mongoose = require('mongoose');

const router = express.Router();

// Allowed status changes. Anything else is a 409.
const NEXT = { pending: ['confirmed', 'cancelled'], confirmed: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };

router.get('/', async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Order.find(filter).sort({ createdAt: -1 }));
});

router.get('/:id', validateId, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
});

// POST /api/orders   body: { customer, items:[{productId,size,grind,qty}], delivery, payment, promo }
// Prices are read from the database, never trusted from the browser.
router.post('/', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new HttpError(400, 'Request body must be a JSON object');
  const { customer, items, delivery = 'standard', payment, promo } = req.body;
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, 'An order needs at least one item');
  if (promo && !PROMOS[String(promo).toUpperCase()]) throw new HttpError(400, 'That promo code is not valid');

  const ids = items.map((i) => i && i.productId);
  if (ids.some((id) => !mongoose.isValidObjectId(id))) throw new HttpError(400, 'Every item needs a valid productId');
  const products = await Product.find({ _id: { $in: ids } });

  let subtotal = 0;
  const lines = items.map((i) => {
    const p = products.find((x) => String(x._id) === String(i.productId));
    if (!p) throw new HttpError(404, `Product not found: ${i.productId}`);
    if (!p.inStock) throw new HttpError(409, `${p.name} is out of stock`);
    if (!SIZES[i.size]) throw new HttpError(400, `${i.size} g is not an available bag size`);
    const unitPrice = Math.round(p.price * SIZES[i.size] * 100) / 100;
    subtotal += unitPrice * i.qty;
    return { product: p._id, name: p.name, size: i.size, grind: i.grind, qty: i.qty, unitPrice };
  });

  const code = promo ? String(promo).toUpperCase() : undefined;
  const order = await Order.create({
    customer, items: lines, delivery, payment, promo: code,
    ...computeTotals(subtotal, delivery, payment, code)
  });
  res.status(201).json(order);
});

// PUT /api/orders/:id   body: { status } and/or { customer: {...} }
router.put('/:id', validateId, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  const { status, customer } = req.body || {};
  if (status === undefined && !customer) throw new HttpError(400, 'Send a status and/or customer details to update');

  if (customer) {
    if (!['pending', 'confirmed'].includes(order.status)) throw new HttpError(409, `A ${order.status} order can no longer be edited`);
    order.customer = { ...order.customer.toObject(), ...customer };
  }
  if (status !== undefined && status !== order.status) {
    if (!(status in NEXT)) throw new HttpError(400, `"${status}" is not a valid status`);
    if (!NEXT[order.status].includes(status)) throw new HttpError(409, `Cannot change an order from ${order.status} to ${status}`);
    order.status = status;
  }
  await order.save();                       // runs the schema validators again
  res.json(order);
});

// DELETE /api/orders/:id  (only pending or cancelled orders can be removed)
router.delete('/:id', validateId, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  if (!['pending', 'cancelled'].includes(order.status)) throw new HttpError(409, `A ${order.status} order cannot be deleted. Cancel it first if it is still allowed.`);
  await order.deleteOne();
  res.json({ message: 'Order deleted', reference: order.reference });
});

module.exports = router;
