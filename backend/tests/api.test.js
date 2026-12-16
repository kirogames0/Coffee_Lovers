const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const { randomUUID } = require('node:crypto');
const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const app = require('../app');
const Product = require('../models/Product');
const products = require('../data');

let server, base, dbReady = false, dbName;
const api = async (method, url, body) => {
  const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
  return { status: res.status, body: await res.json().catch(() => null) };
};

before(async () => {
  server = app.listen(0);
  base = 'http://127.0.0.1:' + server.address().port;
  //const uri = new URL(process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017');
  const uri = new URL(process.env.MONGO_TEST_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017');
 // dbName = 'coffee_lovers_api_test_' + randomUUID().replace(/-/g, '');
 dbName = 'api_' + randomUUID().replace(/-/g, '');
  uri.pathname = '/' + dbName;
  try { await mongoose.connect(uri.toString(), { serverSelectionTimeoutMS: 3000 }); dbReady = true; } catch (e) {}
  if (dbReady) await Product.insertMany(products);
});
after(async () => {
  server.close();
  if (dbReady) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// ---- Error handling (no database needed) ----
test('error handling: bad id, bad JSON, unknown route', async () => {
  for (const [m, u] of [['GET', '/api/products/abc'], ['PUT', '/api/products/abc'], ['DELETE', '/api/products/abc'], ['PUT', '/api/orders/xyz'], ['DELETE', '/api/orders/xyz']]) {
    const r = await api(m, u, m === 'PUT' ? { price: 1 } : undefined);
    assert.equal(r.status, 400, m + ' ' + u);
    assert.ok(r.body.error.message);
  }
  assert.equal((await api('POST', '/api/products', '{ not json')).status, 400);
  const nf = await api('GET', '/api/nothing-here');
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error.status, 404);
});

test('orders: rejects empty cart and bad promo before touching the database', async () => {
  assert.equal((await api('POST', '/api/orders', { items: [] })).status, 400);
  assert.equal((await api('POST', '/api/orders', { items: [{ productId: 'x' }], promo: 'NOPE' })).status, 400);
  assert.equal((await api('POST', '/api/orders', { items: [{ productId: 'x' }], payment: 'card' })).status, 400);
  assert.equal((await api('POST', '/api/orders', {
    items: [{ productId: 'x' }], payment: 'card', cardLast4: '12345', cardExp: '13/30'
  })).status, 400);
  assert.equal((await api('POST', '/api/users/register', { name: 'Test User', email: 'test@example.com', password: 'coffee123' })).status, 400);
  assert.equal((await api('POST', '/api/users/register', {
    name: 'Test User', email: 'test@example.com', phone: '1234', address: '5 Corniche St', city: 'Alexandria', zip: '21500', password: 'coffee123'
  })).status, 400);
  assert.equal((await api('POST', '/api/users/register', {
    name: 'Test User', email: 'test@example.com', phone: '01001234567', address: '5 Corniche St', city: 'Alexandria', zip: '21A00', password: 'coffee123'
  })).status, 400);
});

// ---- Products PUT / DELETE ----
test('products: PUT updates, validates and 404s', async (t) => {
  if (!dbReady) return t.skip('MongoDB not reachable');
  const { body: list } = await api('GET', '/api/products');
  const id = list[0]._id;
  const ok = await api('PUT', '/api/products/' + id, { price: 15.5, inStock: false });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.price, 15.5);
  assert.equal(ok.body.name, list[0].name);
  assert.equal((await api('PUT', '/api/products/' + id, { price: -5 })).status, 400);
  assert.equal((await api('PUT', '/api/products/' + id, { name: list[1].name })).status, 409);
  assert.equal((await api('PUT', '/api/products/' + id, {})).status, 400);
  assert.equal((await api('PUT', '/api/products/' + new mongoose.Types.ObjectId(), { price: 1 })).status, 404);
});

test('products: DELETE removes once, then 404', async (t) => {
  if (!dbReady) return t.skip('MongoDB not reachable');
  const created = await api('POST', '/api/products', { ...products[0], name: 'Temp Bean' });
  assert.equal(created.status, 201);
  assert.equal((await api('DELETE', '/api/products/' + created.body._id)).status, 200);
  assert.equal((await api('DELETE', '/api/products/' + created.body._id)).status, 404);
});

// ---- Orders ----
const customer = { name: 'Sara Ali', phone: '01001234567', email: 'sara@example.com', address: '5 Corniche St', city: 'Alexandria', zip: '21500' };

test('orders: full lifecycle', async (t) => {
  if (!dbReady) return t.skip('MongoDB not reachable');
  const { body: list } = await api('GET', '/api/products');
  const p = list.find((x) => x.inStock);
  const created = await api('POST', '/api/orders', { customer, items: [{ productId: p._id, size: 500, grind: 'Filter', qty: 2 }], payment: 'cod', promo: 'bean10' });
  assert.equal(created.status, 201);
  const sub = Math.round(p.price * 1.8 * 100) / 100 * 2;
  assert.equal(created.body.subtotal, Math.round(sub * 100) / 100);
  assert.equal(created.body.codFee, 3);
  assert.equal(created.body.status, 'pending');
  const id = created.body._id;

  assert.equal((await api('POST', '/api/orders', {
    customer: { ...customer, zip: '21A00' }, items: [{ productId: p._id, size: 250, grind: 'Filter', qty: 1 }], payment: 'cod'
  })).status, 400);
  const card = await api('POST', '/api/orders', {
    customer, items: [{ productId: p._id, size: 250, grind: 'Filter', qty: 1 }],
    payment: 'card', cardLast4: '4242', cardExp: '12/30', cardnum: '4111111111111111', cvc: '123'
  });
  assert.equal(card.status, 201);
  assert.equal(card.body.cardLast4, undefined);
  assert.equal(card.body.cardExp, undefined);
  assert.equal(card.body.customer.phone, customer.phone);
  assert.equal(card.body.customer.address, customer.address);
  assert.equal(card.body.cardnum, undefined);
  assert.equal(card.body.cvc, undefined);
  assert.equal((await api('POST', '/api/orders', {
    customer: { ...customer, email: 'bad' }, items: [{ productId: p._id, size: 250, grind: 'Filter', qty: 1 }], payment: 'card'
  })).status, 400);
  assert.equal((await api('POST', '/api/orders', {
    customer, items: [{ productId: p._id, size: 123, grind: 'Filter', qty: 1 }], payment: 'card'
  })).status, 400);
  assert.equal((await api('POST', '/api/orders', {
    customer, items: [{ productId: new mongoose.Types.ObjectId(), size: 250, grind: 'Filter', qty: 1 }], payment: 'card'
  })).status, 404);

  const registration = await api('POST', '/api/users/register', {
    name: 'Profile Tester', email: `profile-${randomUUID()}@example.com`,
    phone: '+20 100 123 4567', address: '5 Corniche St', city: 'Alexandria', zip: '21500',
    password: 'coffee123'
  });
  assert.equal(registration.status, 201);
  assert.equal(registration.body.phone, '+20 100 123 4567');
  assert.equal(registration.body.address, '5 Corniche St');
  const login = await api('POST', '/api/users/login', { email: registration.body.email, password: 'coffee123' });
  assert.equal(login.body.city, 'Alexandria');
  assert.equal(login.body.zip, '21500');

  assert.equal((await api('PUT', '/api/orders/' + id, { customer: { city: 'Cairo' } })).body.customer.city, 'Cairo');
  assert.equal((await api('PUT', '/api/orders/' + id, { status: 'delivered' })).status, 409);
  assert.equal((await api('PUT', '/api/orders/' + id, { status: 'confirmed' })).body.status, 'confirmed');
  assert.equal((await api('DELETE', '/api/orders/' + id)).status, 409);
  assert.equal((await api('PUT', '/api/orders/' + id, { status: 'cancelled' })).status, 200);
  assert.equal((await api('PUT', '/api/orders/' + id, { customer: { city: 'X' } })).status, 409);
  assert.equal((await api('DELETE', '/api/orders/' + id)).status, 200);
  assert.equal((await api('GET', '/api/orders/' + id)).status, 404);
});
