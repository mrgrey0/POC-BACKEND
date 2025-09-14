const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const warehouseSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  addedAt: { type: Date, default: Date.now }
});

module.exports = model('Warehouse', warehouseSchema);