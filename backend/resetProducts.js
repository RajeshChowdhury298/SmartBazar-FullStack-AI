require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("📡 Connected to MongoDB...");
    
    try {
        // This deletes the entire collection and its broken indexes
        await mongoose.connection.db.dropCollection('products');
        console.log("🗑️ Collection 'products' deleted successfully.");
    } catch (err) {
        console.log("⚠️ Collection didn't exist or was already empty.");
    }

    console.log("✅ Database is now clean. Restart server.js to recreate the collection.");
    process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });