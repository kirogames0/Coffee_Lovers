const mongoose = require('mongoose');
const { SIZES, GRINDS } = require('../config/pricing');

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const DELIVERY = ['standard', 'express'];
const PAYMENT = ['card', 'cod'];

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  size: { type: Number, required: true, enum: { values: Object.keys(SIZES).map(Number), message: '{VALUE} g is not an available bag size' } },
  grind: { type: String, required: true, enum: { values: GRINDS, message: '{VALUE} is not an available grind' } },
  qty: { type: Number, required: true, min: [1, 'Quantity must be at least 1'], max: [20, 'Quantity must be at most 20'], validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' } },
  unitPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  reference: { type: String, unique: true },
  customer: {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    phone: { type: String, required: [true, 'Phone is required'], trim: true, validate: { validator: (v) => v.replace(/\D/g, '').length >= 8, message: 'Phone number is too short' } },
    email: { type: String, required: [true, 'Email is required'], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Email is not valid'] },
    address: { type: String, required: [true, 'Address is required'], trim: true },
    city: { type: String, required: [true, 'City is required'], trim: true },
    zip: { type: String, required: [true, 'Postal code is required'], trim: true, match: [/^\d{3,}$/, 'Postal code must contain at least 3 digits'] },
    notes: { type: String, trim: true }
  },
  items: { type: [itemSchema], validate: { validator: (v) => v.length > 0, message: 'An order needs at least one item' } },
  delivery: { type: String, enum: { values: DELIVERY, message: '{VALUE} is not a delivery method' }, default: 'standard' },
  payment: { type: String, required: [true, 'Payment method is required'], enum: { values: PAYMENT, message: '{VALUE} is not a payment method' } },
  promo: { type: String, uppercase: true },
  subtotal: Number, discount: Number, shipping: Number, codFee: Number, total: Number,
  status: { type: String, enum: STATUSES, default: 'pending' }
}, { timestamps: true });

orderSchema.pre('validate', function () {
  if (!this.reference) this.reference = 'CL' + Math.floor(100000 + Math.random() * 900000);
});

module.exports = mongoose.model('Order', orderSchema);
module.exports.STATUSES = STATUSES;
