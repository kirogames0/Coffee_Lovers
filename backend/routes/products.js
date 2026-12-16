// Task 3: GET and POST routes for the main Product collection.
const express = require('express');
const Product = require('../models/Product');
const validateId = require('../middleware/validateId');
const HttpError = require('../utils/httpError');
const { ROASTS } = require('../models/Product');

const router = express.Router();

// GET /api/products?roast=Medium%20roast&inStock=true
// Supported filters: roast and inStock (the Product schema has no category field).
router.get('/', async (req, res) => {
  const filter = {};

  if (req.query.roast !== undefined) {
    if (typeof req.query.roast !== 'string' || !ROASTS.includes(req.query.roast)) {
      throw new HttpError(400, `Invalid roast filter. Choose one of: ${ROASTS.join(', ')}`);
    }
    filter.roast = req.query.roast;
  }

  if (req.query.inStock !== undefined) {
    if (req.query.inStock !== 'true' && req.query.inStock !== 'false') {
      throw new HttpError(400, 'inStock filter must be either true or false');
    }
    filter.inStock = req.query.inStock === 'true';
  }

  const products = await Product.find(filter).sort({ createdAt: 1 });
  res.status(200).json(products);
});

// GET /api/products/:id
router.get('/:id', validateId, async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new HttpError(404, 'Product not found');
  }

  res.status(200).json(product);
});

// POST /api/products
router.post('/', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }

  const product = await Product.create(req.body);
  res.status(201).json(product);
});

module.exports = router;