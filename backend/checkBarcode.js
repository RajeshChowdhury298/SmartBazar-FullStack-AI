require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("📡 Connected. Fetching LAST 3 added products...");
    
    // This finds the most recently added items to see their structure
    const lastProducts = await Product.find().sort({ _id: -1 }).limit(3);
    
    if (lastProducts.length > 0) {
      console.log("-----------------------------------------");
      lastProducts.forEach(p => {
        console.log(`Name: ${p.name}`);
        console.log(`Barcode: "${p.barcode}" (Type: ${typeof p.barcode})`);
        console.log(`Price: ${p.price}`);
        console.log("-----------------------------------------");
      });
    } else {
      console.log("⚠️ Your database is completely empty!");
    }
    process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });