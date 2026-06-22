// Run with: node seed/seed.js
// Creates the default admin account and a few sample products.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");

const sampleProducts = [
  {
    name: "IronFuel Whey Gold 2kg",
    description: "Fast-absorbing 100% whey protein concentrate with 24g protein per serving. Supports muscle recovery and growth.",
    category: "Whey Protein",
    price: 9500,
    stock: 40,
    flavor: "Chocolate",
    weight: "2kg",
    images: [],
  },
  {
    name: "IronFuel Mass Builder 3kg",
    description: "High-calorie mass gainer blend of whey, oats and complex carbs for serious bulking phases.",
    category: "Mass Gainer",
    price: 8200,
    stock: 25,
    flavor: "Vanilla",
    weight: "3kg",
    images: [],
  },
  {
    name: "IronFuel Pre-Ignite",
    description: "Explosive pre-workout with caffeine, beta-alanine and citrulline malate for energy and pumps.",
    category: "Pre-Workout",
    price: 4500,
    stock: 60,
    flavor: "Blue Raspberry",
    weight: "300g / 30 servings",
    images: [],
  },
  {
    name: "IronFuel Creatine Monohydrate",
    description: "Micronised, lab-tested creatine monohydrate for strength, power and lean muscle gains.",
    category: "Creatine",
    price: 3200,
    stock: 80,
    flavor: "Unflavored",
    weight: "500g",
    images: [],
  },
  {
    name: "IronFuel BCAA Recover",
    description: "2:1:1 branched-chain amino acids to reduce muscle soreness and support recovery between sessions.",
    category: "BCAA & Amino Acids",
    price: 3800,
    stock: 50,
    flavor: "Watermelon",
    weight: "400g",
    images: [],
  },
  {
    name: "IronFuel Daily Multivitamin",
    description: "Complete multivitamin and mineral formula designed for active athletes.",
    category: "Vitamins & Minerals",
    price: 2100,
    stock: 70,
    flavor: "N/A",
    weight: "60 tablets",
    images: [],
  },
];

const run = async () => {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@ironfuel.com").toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || "Admin",
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || "Admin@12345",
      phone: "0000000000",
      role: "admin",
    });
    console.log(`Admin account created: ${adminEmail}`);
  } else {
    console.log("Admin account already exists, skipping");
  }

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(sampleProducts);
    console.log(`Inserted ${sampleProducts.length} sample products`);
  } else {
    console.log("Products already exist, skipping sample insert");
  }

  console.log("Seeding complete");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
