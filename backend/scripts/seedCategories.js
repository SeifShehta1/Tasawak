require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");

const categories = [
  { name: "ملابس", slug: "clothes", sortOrder: 1 },
  { name: "اكسسوارات", slug: "accessories", sortOrder: 2 },
  { name: "أخرى", slug: "other", sortOrder: 99 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const c of categories) {
    await Category.updateOne({ slug: c.slug }, { $setOnInsert: c }, { upsert: true });
  }
  console.log("Categories ready");
  await mongoose.disconnect();
})().catch((err) => { console.error(err); process.exit(1); });
