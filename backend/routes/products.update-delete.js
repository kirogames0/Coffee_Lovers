// Task 4: PUT and DELETE for products. Mounted on the same path as routes/products.js.
const express = require('express');
const Product = require('../models/Product');
const validateId = require('../middleware/validateId');
const HttpError = require('../utils/httpError');

const router = express.Router();
const EDITABLE = ['name', 'origin', 'roast', 'level', 'price', 'image', 'tag', 'notes', 'desc', 'inStock'];

// PUT /api/products/:id  (only the fields you send are changed)
router.put('/:id', validateId, async (req, res) => {
  const changes = {};
  const body = req.body || {};
  for (const key of EDITABLE) if (key in body) changes[key] = body[key];
  if (!Object.keys(changes).length) throw new HttpError(400, `Send at least one of: ${EDITABLE.join(', ')}`);

  const product = await Product.findByIdAndUpdate(req.params.id, changes, { returnDocument: 'after', runValidators: true });
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
});

// DELETE /api/products/:id
router.delete('/:id', validateId, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  res.json({ message: 'Product deleted', product });
});

module.exports = router;
