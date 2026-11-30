const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    category: { type: String, trim: true, default: 'Lifestyle', maxlength: 60 },
    sizes: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
