const mongoose = require("mongoose");

const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الدقهلية", "الشرقية",
  "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد",
  "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط",
  "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد",
  "مطروح", "شمال سيناء", "جنوب سيناء",
];

const settingsSchema = new mongoose.Schema({
  _id: { 
      type: String, default: "store" 
},
  deliveryGovernorates: {
    type: [{ type: String, enum: GOVERNORATES }],
    default: [],
  },
});

module.exports = mongoose.model("Settings", settingsSchema);
module.exports.GOVERNORATES = GOVERNORATES;