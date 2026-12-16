const mongoose = require('mongoose');

// Roast types used by the shop. Also used as the filter values in the API (?roast=...)
const ROASTS = ['Light roast', 'Medium roast', 'Medium dark roast', 'Dark roast'];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      unique: true,
      maxlength: 80
    },
    origin: {
      type: String,
      required: [true, 'Origin is required'],
      trim: true
    },
    roast: {
      type: String,
      required: [true, 'Roast type is required'],
      enum: { values: ROASTS, message: '{VALUE} is not a valid roast type' }
    },
    level: {
      type: Number,
      required: [true, 'Roast level is required'],
      min: [1, 'Roast level must be at least 1'],
      max: [5, 'Roast level must be at most 5']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    image: { type: String, default: 'default.jpg' },
    tag: { type: String, trim: true },
    notes: { type: [String], default: [] },
    desc: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description is too short']
    },
    inStock: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.ROASTS = ROASTS;
