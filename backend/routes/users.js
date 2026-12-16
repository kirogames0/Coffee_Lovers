// Accounts live in MongoDB (they used to be in the browser's localStorage).
const express = require('express');
const crypto = require('node:crypto');
const User = require('../models/User');
const HttpError = require('../utils/httpError');

const router = express.Router();

// POST /api/users/register   body: { name, email, phone, address, city, zip, password }
router.post('/register', async (req, res) => {
  const { name, email, phone, address, city, zip, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 8 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
    throw new HttpError(400, 'Password must be at least 8 characters with letters and numbers');
  }
  if (typeof phone !== 'string' || phone.replace(/\D/g, '').length < 8) {
    throw new HttpError(400, 'Phone number must contain at least 8 digits');
  }
  if (![address, city, zip].every((value) => typeof value === 'string' && value.trim())) {
    throw new HttpError(400, 'Street address, city and postal code are required');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const user = await User.create({
    name, email, phone, address, city, zip, salt,
    passwordHash: User.hashPassword(password, salt)
  });
  res.status(201).json(user);              // 400 if invalid, 409 if the email already exists
});

// POST /api/users/login   body: { email, password }
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new HttpError(400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !user.checkPassword(password)) throw new HttpError(401, 'Email or password is incorrect');
  res.json(user);
});

module.exports = router;
