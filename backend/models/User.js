const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true }, // Updated to required for Wallet logic
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  
  // Shopping Features
  budget: { type: Number, default: 0 },
  walletBalance: { type: Number, default: 0 }, // Traditional "Coins"
  points: { type: Number, default: 0 },        // New "E-Currency" points

  // Security Features
  otp: { type: String },
  otpExpires: { type: Date }
});

module.exports = mongoose.model('User', userSchema);