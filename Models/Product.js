const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const productSchema = new Schema({
  productName: { type: String, required: true },
  productId: { type: String, required: true, unique: true }, // QR will encode this
  description: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  qrCode: { type: String },   // base64 image, generated from productId
  inStock: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = model('Product', productSchema);
