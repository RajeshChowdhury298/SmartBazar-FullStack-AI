const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to DB for Seeding..."))
  .catch(err => console.log("❌ DB Connection Error:", err));

// 1. Your specific Real Products (The ones you might scan physically)
const realProducts = [
  { name: "Maggi Noodles", barcode: "8901058864024", price: 14, weight: 70, category: "Snacks", keywords: ["noodles", "snack", "instant"] },
  { name: "Coca Cola 500ml", barcode: "5449000000996", price: 40, weight: 500, category: "Drinks", keywords: ["drink", "soda", "coke"] },
  { name: "Basmati Rice 1kg", barcode: "111", price: 100, weight: 1000, category: "Grocery", keywords: ["rice", "grain", "basmati"] },
  { name: "Amul Butter 100g", barcode: "222", price: 56, weight: 100, category: "Dairy", keywords: ["butter", "dairy", "amul"] },
  { name: "Fresh Paneer 200g", barcode: "333", price: 90, weight: 200, category: "Dairy", keywords: ["paneer", "cheese", "dairy"] },
  { name: "Lays Blue Chips", barcode: "8901491101820", price: 20, weight: 50, category: "Snacks", keywords: ["chips", "snack", "potato"] },
  { name: "Tata Salt 1kg", barcode: "8904043900000", price: 28, weight: 1000, category: "Grocery", keywords: ["salt", "grocery", "cooking"] },
  { name: "Britannia Biscuits", barcode: "8901063010023", price: 30, weight: 120, category: "Snacks", keywords: ["biscuit", "cookie", "snack"] },
  { name: "Dairy Milk Silk", barcode: "7622200000000", price: 80, weight: 60, category: "Chocolates", keywords: ["chocolate", "sweet", "cadbury"] },
  { name: "Colgate Toothpaste", barcode: "8901314010520", price: 65, weight: 150, category: "Personal Care", keywords: ["toothpaste", "brush", "teeth"] }
];

// 2. Data Arrays to Generate Random Products
const categories = ["Snacks", "Drinks", "Grocery", "Dairy", "Personal Care", "Stationery", "Electronics", "Vegetables", "Fruits"];
const adjectives = ["Premium", "Organic", "Fresh", "Classic", "Spicy", "Sweet", "Crunchy", "Healthy", "Tasty", "Royal"];
const baseNames = [
  "Potato Chips", "Fruit Juice", "Whole Wheat Atta", "Milk Packet", "Shampoo", "Notebook", "USB Cable", "Tomato", "Apple", "Chocolate Bar",
  "Cookies", "Soda Can", "Mustard Oil", "Yogurt", "Soap Bar", "Pen Set", "Headphones", "Onion", "Banana", "Candy Pack",
  "Namkeen", "Water Bottle", "Sugar", "Cheese Slices", "Face Wash", "Marker", "Mouse", "Garlic", "Orange", "Protein Bar"
];

// Function to generate a random number between min and max
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Function to generate dummy products
const generateDummyProducts = (count) => {
  const dummyProducts = [];
  for (let i = 0; i < count; i++) {
    const category = categories[randomInt(0, categories.length - 1)];
    const adjective = adjectives[randomInt(0, adjectives.length - 1)];
    const baseName = baseNames[randomInt(0, baseNames.length - 1)];
    
    // Create a unique Name and Barcode
    const name = `${adjective} ${baseName} ${randomInt(1, 100)}`; 
    const barcode = `DUMMY${1000 + i}`; // Barcodes like DUMMY1000, DUMMY1001...
    
    const price = randomInt(10, 2000); // Price between ₹10 and ₹2000
    const weight = randomInt(50, 5000); // Weight between 50g and 5kg
    
    // Generate simple keywords based on name
    const keywords = [category.toLowerCase(), baseName.split(" ")[0].toLowerCase(), "item"];

    dummyProducts.push({
      name,
      barcode,
      price,
      weight,
      category,
      keywords
    });
  }
  return dummyProducts;
};

// 3. Main Seed Function
const seed = async () => {
  try {
    // Clear existing data
    await Product.deleteMany({});
    console.log("🗑️  Old products cleared.");

    // Add Real Products
    await Product.insertMany(realProducts);
    console.log(`✅ Added ${realProducts.length} Real Products.`);

    // Generate and Add 1000 Dummy Products
    const dummyData = generateDummyProducts(1000);
    await Product.insertMany(dummyData);
    console.log(`✅ Added ${dummyData.length} Dummy Products.`);

    console.log("🎉 Shop Database Fully Stocked with 1000+ Items!");
    process.exit();

  } catch (error) {
    console.error("❌ Seeding Error:", error);
    process.exit(1);
  }
};

// Run the function
seed();