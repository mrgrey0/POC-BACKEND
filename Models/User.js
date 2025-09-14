const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // plain for now
  role: {
    type: String,
    enum: ['manufacturer', 'seller', 'distributor'],
    required: true
  }
}, { timestamps: true });

module.exports = model('User', userSchema);
