require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Import Models
const Product = require('./models/Product');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5001;

// --- 1. MIDDLEWARE ---
app.use(express.json());
app.use(cors()); // Critical: Allows Frontend to talk to Backend

// --- 2. NODEMAILER CONFIGURATION (Defined early to avoid ReferenceErrors) ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// --- 3. INITIALIZE GEMINI ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// --- 4. DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");
    const count = await Product.countDocuments();
    if (count === 0) console.log("⚠️ WARNING: Database is empty.");
    
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ DB Connection Error:", err);
    process.exit(1); 
  });

// --- 5. API ROUTES ---

// Admin Signup with Email OTP
app.post('/api/admin/signup', async (req, res) => {
  const { name, email, password, phone } = req.body;
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const admin = new User({
      name, email, phone,
      password: hashedPassword,
      isAdmin: true,
      otp: otp,
      otpExpires: Date.now() + 3600000 
    });

    await admin.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Admin Portal OTP',
      text: `Hello ${name}, your verification code is: ${otp}`
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("❌ Email Error:", error);
        return res.status(500).json({ error: "Admin created but email failed. Check App Password." });
      }
      res.json({ message: "Admin registered! Check your email for OTP." });
    });

  } catch (error) {
    console.error("🔥 SERVER CRASH DETAIL:", error);
    res.status(500).json({ error: error.message }); // Sends the real error to your browser
  }
});

// NEW ROUTE: Trigger OTP specifically for Admin Login
app.post('/api/admin/send-login-otp', async (req, res) => {
  const { email } = req.body;
  try {
    const admin = await User.findOne({ email, isAdmin: true });
    if (!admin) return res.status(404).json({ error: "Admin not registered" });

    // Generate new OTP
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Update admin record in DB with new OTP
    admin.otp = newOtp;
    admin.otpExpires = Date.now() + 600000; // 10 minutes expiry
    await admin.save();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Login Verification - SmartBazar Admin',
      text: `Your login verification code is: ${newOtp}. It will expire in 10 minutes.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "A fresh OTP has been sent to your email." });

  } catch (error) {
    console.error("❌ Login OTP Error:", error);
    res.status(500).json({ error: "Failed to send OTP. Check backend logs." });
  }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  const { email, password, otp } = req.body;
  try {
    if (!process.env.JWT_SECRET) return res.status(500).json({ error: "JWT_SECRET missing in .env" });

    const admin = await User.findOne({ email, isAdmin: true });
    if (!admin) return res.status(404).json({ error: "Admin not found" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch || admin.otp !== otp) {
      return res.status(401).json({ error: "Invalid Credentials or OTP" });
    }

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, admin: { name: admin.name, email: admin.email } });
  } catch (error) {
    res.status(500).json({ error: "Login error" });
  }
});

// --- ADMIN MANAGEMENT ROUTES ---

// 1. Get all admins
app.get('/api/admins', async (req, res) => {
  try {
    const admins = await User.find({ isAdmin: true }, '-password'); // Exclude password for security
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch admins" });
  }
});

// 2. Update an admin
app.put('/api/admins/:id', async (req, res) => {
  const { name, email, phone } = req.body;
  try {
    const updatedAdmin = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone },
      { new: true, runValidators: true }
    );
    if (!updatedAdmin) return res.status(404).json({ error: "Admin not found" });
    res.json(updatedAdmin);
  } catch (error) {
    res.status(500).json({ error: "Update failed. Email or Phone might already exist." });
  }
});

// 3. Delete an admin
app.delete('/api/admins/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Admin removed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

// Standard User Registration
app.post('/api/register', async (req, res) => {
    const { name, phone } = req.body;
    try {
      let user = await User.findOne({ phone });
      if (!user) {
        user = new User({ name, phone });
        await user.save();
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Registration error" });
    }
});

// --- ADMIN: Add OR Update Product ---
app.post('/api/products/add', async (req, res) => {
  const { name, price, barcode, weight, category } = req.body;
  try {
    const newProduct = new Product({ 
      name, 
      price: Number(price), 
      barcode: String(barcode).trim(),
      weight: Number(weight), // Crucial: Schema needs this!
      category: category || "General"
    });
    
    await newProduct.save();
    res.json({ success: true, message: "Product added with weight!" });
  } catch (error) {
    console.error("❌ DB Save Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET product by barcode for the Shop/Cart side
app.get('/api/product/:barcode', async (req, res) => {
  const scancode = String(req.params.barcode).trim(); 
  console.log(`🔍 Shop Scanning: [${scancode}]`);
  
  try {
    const product = await Product.findOne({ barcode: scancode });
    
    if (product) {
      console.log(`✅ Match Found: ${product.name} (${product.weight}g)`);
      res.json(product);
    } else {
      console.warn(`❌ No Match in DB for: ${scancode}`);
      res.status(404).json({ message: "Product not found! Please check the barcode." });
    }
  } catch (error) {
    console.error("❌ Shop Scan Error:", error);
    res.status(500).json({ message: "Internal Server Error during scan." });
  }
});

// Gemini AI Ingredient Finder
app.post('/api/ai-recipe', async (req, res) => {
  const { dishName } = req.body;
  try {
    const result = await model.generateContent(`List the ingredients for ${dishName} as a comma-separated list.`);
    const response = await result.response;
    res.json({ reply: response.text() });
  } catch (error) {
    res.status(500).json({ reply: "AI Model connection issue." });
  }
});

// Pantry Check
app.post('/api/check-pantry', async (req, res) => {
  const { ingredients } = req.body;
  try {
    const ingredientArray = ingredients.split(',').map(item => item.trim()).filter(i => i !== "");
    const matchedProducts = await Product.find({
      name: { $in: ingredientArray.map(ing => new RegExp(ing, 'i')) }
    });
    res.json({ matches: matchedProducts });
  } catch (error) {
    res.status(500).json({ message: "Pantry check error" });
  }
});

// --- GET USER POINTS ---
app.get('/api/user-points/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ points: user.points || 0 });
  } catch (error) {
    res.status(500).json({ error: "Server error fetching points" });
  }
});

// Route to add points to a user's account
app.post('/api/update-points', async (req, res) => {
  const { phone, pointsToAdd } = req.body;
  try {
    const updatedUser = await User.findOneAndUpdate(
      { phone: phone }, 
      { $inc: { points: pointsToAdd } },
      { new: true }
    );
    res.json({ success: true, newBalance: updatedUser.points });
  } catch (error) {
    res.status(500).json({ error: "Point update failed" });
  }
});