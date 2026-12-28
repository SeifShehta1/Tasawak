const mongoose = require("mongoose");

const isInteger = { validator: Number.isInteger, message: "{PATH} must be an integer" };

const variantSchema = new mongoose.Schema({
  size: { 
    type: String, default: null, trim: true 
  },   // null for accessories
  color: { 
    type: String, default: null, trim: true 
  },
  stock: { 
    type: Number, required: true, min: 0, default: 0, validate: isInteger 
  },
});

const discountSchema = new mongoose.Schema({
  type: { 
    type: String, enum: ["percent", "fixed"], required: true 
  },
  value: { 
    type: Number, required: true, min: 1, validate: isInteger 
  },
  startsAt: { 
    type: Date, default: null 
  },
  endsAt: { 
    type: Date, default: null 
  },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { 
    type: String, required: true, trim: true 
  },
  description: { 
    type: String, default: "", maxlength: 3000 
  },
  category: { 
    type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true 
  },
  images: [{ 
    type: String 
  }],
  price: { 
    type: Number, required: true, min: 0, validate: isInteger 
  },
  discount: { 
    type: discountSchema, default: null 
  },
  finalPrice: { 
    type: Number, min: 0 
  },
  variants: {
    type: [variantSchema],
    validate: { validator: (v) => v.length > 0, message: "Add at least one variant" },
  },

  attributes: { 
    type: Map, of: String, default: {} 
  },
  tags: [{ type: String, trim: true, lowercase: true }],
  ratingAverage: { 
    type: Number, default: 0, min: 0, max: 5 
  },
  ratingCount: { 
    type: Number, default: 0, min: 0 
  },
  soldCount: { 
    type: Number, default: 0, min: 0 
  },
  isActive: { 
    type: Boolean, default: true 
  },   
}, { timestamps: true });

productSchema.methods.calculateFinalPrice = function (now = new Date()) {
  const d = this.discount;
  if (!d || (d.startsAt && d.startsAt > now) || (d.endsAt && d.endsAt <= now)) return this.price;
  const off = d.type === "percent" ? Math.round((this.price * d.value) / 100) : d.value;
  return Math.max(this.price - off, 0);
};

productSchema.pre("validate", function () {
  if (this.discount?.type === "percent" && this.discount.value > 100) {
    this.invalidate("discount.value", "Percentage discount cannot exceed 100");
  }
  if (typeof this.price === "number") this.finalPrice = this.calculateFinalPrice();
});

productSchema.statics.refreshDiscountPrices = async function () {
  const products = await this.find({ discount: { $ne: null } });
  for (const p of products) {
    const finalPrice = p.calculateFinalPrice();
    if (finalPrice !== p.finalPrice) await this.updateOne({ _id: p._id }, { finalPrice });
  }
};

productSchema.index({ category: 1, isActive: 1, finalPrice: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, ratingAverage: -1 });
productSchema.index({ isActive: 1, soldCount: -1 });
productSchema.index({ name: "text", description: "text", tags: "text" }, { default_language: "none" });

module.exports = mongoose.model("Product", productSchema);
