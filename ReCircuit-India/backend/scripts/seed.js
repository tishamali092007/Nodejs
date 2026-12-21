require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");

// Sample rates only. Change them from Admin > Categories.
const list = [
  ["IT & Telecom", 150], ["Large Appliances", 25], ["Small Electronics", 60],
  ["Batteries & Power Backup", 80], ["Solar & Industrial", 35], ["Society / Bulk Drive", 40],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const [name, estimatedRate] of list) {
    await Category.updateOne({ name }, { $setOnInsert: { name, estimatedRate, unit: "kg" } }, { upsert: true });
  }
  console.log("Categories ready.");
  await mongoose.disconnect();
})().catch((error) => { console.error(error.message); process.exit(1); });
