const mongoose = require('mongoose');
const crypto = require('node:crypto');


const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, minlength: [2, 'Name is too short'], maxlength: 80 },
  email: {
    type: String, required: [true, 'Email is required'], trim: true, lowercase: true, unique: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Email is not valid']
  },
  phone: {
    type: String, trim: true,
    validate: { validator: (v) => v == null || v.replace(/\D/g, '').length >= 8, message: 'Phone number must contain at least 8 digits' }
  },
  address: { type: String, trim: true },
  city: { type: String, trim: true },
  zip: { type: String, trim: true, match: [/^\d{3,}$/, 'Postal code must contain at least 3 digits'] },
  salt: { type: String, required: true },
  passwordHash: { type: String, required: true }
}, {
  timestamps: true,
  
  toJSON: { transform: (doc, ret) => { delete ret.salt; delete ret.passwordHash; delete ret.__v; return ret; } }
});

userSchema.statics.hashPassword = function (password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
};

userSchema.methods.checkPassword = function (password) {
  const a = Buffer.from(this.constructor.hashPassword(password, this.salt), 'hex');
  const b = Buffer.from(this.passwordHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

module.exports = mongoose.model('User', userSchema);
