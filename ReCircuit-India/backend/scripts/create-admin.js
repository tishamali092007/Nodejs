require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
(async () => {
  const [name, email, password] = process.argv.slice(2);
  if (!name || !email || !password || password.length < 12) {
    console.error('Usage: node scripts/create-admin.js "Admin Name" admin@example.com "StrongPassword12+"');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new Error("An account with this email already exists.");
  const user = await User.create({ name, email, password, role: "admin" });
  console.log(`Admin created: ${user.email}`);
  await mongoose.disconnect();
})().catch(async error => { console.error(error.message); await mongoose.disconnect().catch(() => {}); process.exit(1); });
