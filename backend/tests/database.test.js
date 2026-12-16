const assert = require('node:assert/strict');
const { test } = require('node:test');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const Product = require('../models/Product');
const User = require('../models/User');
const products = require('../data');

test('Member 2: sample data and schema validation', () => {
  assert.ok(products.length >= 10);
  assert.equal(new Set(products.map(p => p.name)).size, products.length);
  for (const product of products) {
    assert.equal(new Product(product).validateSync(), undefined);
    assert.equal(path.basename(product.image), product.image, `${product.name} image must be a filename`);
    assert.ok(fs.existsSync(path.join(__dirname, '../../frontend/Products/images', product.image)), `${product.name} image file must exist`);
  }
  assert.ok(fs.existsSync(path.join(__dirname, '../../frontend/Products/images/default.jpg')));
  for (const invalid of [{ name: '' }, { price: -1 }, { level: 6 }, { roast: 'invalid' }]) {
    assert.ok(new Product({ ...products[0], ...invalid }).validateSync());
  }
});

test('User contact details are trimmed and phone requires at least 8 digits', () => {
  const valid = {
    name: 'Test User', email: 'test@example.com', phone: ' +20 100 123 4567 ',
    address: ' 5 Corniche St ', city: ' Alexandria ', zip: ' 21500 ',
    salt: 'salt', passwordHash: 'hash'
  };
  const user = new User(valid);
  assert.equal(user.validateSync(), undefined);
  assert.equal(user.phone, '+20 100 123 4567');
  assert.equal(user.address, '5 Corniche St');
  assert.ok(new User({ ...valid, phone: '1234567' }).validateSync());
  assert.ok(new User({ ...valid, zip: '21A00' }).validateSync());
  assert.ok(new User({ ...valid, phone: '' }).validateSync());
});

test('Member 2: seed persists all products in an isolated MongoDB database', async () => {
  // const uri = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017';
  const uri = process.env.MONGO_TEST_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
  //const dbName = 'coffee_lovers_test_' + randomUUID().replace(/-/g, '');
  const dbName = 'cl_test_' + randomUUID().replace(/-/g, '').slice(0, 16);
  const parsed = new URL(uri);
  parsed.pathname = '/' + dbName;
  const testUri = parsed.toString();
  try {
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    const result = spawnSync(process.execPath, [path.join(__dirname, '../seed.js')], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, MONGO_URI: testUri },
      encoding: 'utf8',
      timeout: 30000
    });
    assert.equal(result.status, 0, result.error?.message || result.stderr);
    assert.equal(await Product.countDocuments(), products.length);
    const saved = await Product.find().lean();
    for (const expected of products) {
      const actual = saved.find(p => p.name === expected.name);
      assert.ok(actual, expected.name);
      for (const [key, value] of Object.entries(expected)) assert.deepEqual(actual[key], value);
      assert.equal(actual.inStock, true);
    }
    console.log('Verified ' + saved.length + ' persisted products in isolated test database');
  } finally {
    try {
      if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  }
});
