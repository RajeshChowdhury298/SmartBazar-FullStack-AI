require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("📡 Connected to MongoDB...");
    
    // Access the products collection directly
    const collection = mongoose.connection.collection('products');
    
    console.log("🗑️ Dropping all indexes on the products collection...");
    try {
        await collection.dropIndexes();
        console.log("✅ All indexes cleared (including the duplicate barcode memory).");
    } catch (err) {
        console.log("⚠️ No indexes to drop or collection is empty.");
    }

    console.log("🚀 Now, the next time you run server.js, Mongoose will recreate clean indexes.");
    process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });