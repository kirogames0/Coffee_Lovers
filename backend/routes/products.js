// STAND-IN for Task 3 (GET and POST). Replace or merge with the real task 3 file when it lands.
const express = require('express');
const Product = require('../models/Product');
const validateId = require('../middleware/validateId');
const HttpError = require('../utils/httpError');

const router = express.Router();

// GET /api/products?roast=Light roast&inStock=true
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.roast) filter.roast = req.query.roast;
  if (req.query.inStock) filter.inStock = req.query.inStock === 'true';
  res.json(await Product.find(filter).sort({ createdAt: 1 }));
});

router.get('/:id', validateId, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
});

router.post('/', async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

module.exports = router;
