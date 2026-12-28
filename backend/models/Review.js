const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  product: { 
    type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, ref: "User", required: true 
  },
  rating: { 
    type: Number, required: true, min: 1, max: 5,
    validate: { validator: Number.isInteger, message: "rating must be 1 to 5 stars" } 
  },
  comment: { 
    type: String, default: "", trim: true, maxlength: 500 
  },
}, { timestamps: true });

reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ product: 1, createdAt: -1 });

reviewSchema.statics.updateProductRating = async function (productId) {
  const [stats] = await this.aggregate([
    { $match: { product: productId } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await mongoose.model("Product").updateOne(
    { _id: productId },
    { ratingAverage: stats ? Math.round(stats.average * 10) / 10 : 0, ratingCount: stats?.count ?? 0 }
  );
};

reviewSchema.post("save", async function () {
  await this.constructor.updateProductRating(this.product);
});
reviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) await doc.constructor.updateProductRating(doc.product);
});
reviewSchema.post("deleteOne", { document: true, query: false }, async function () {
  await this.constructor.updateProductRating(this.product);
});

module.exports = mongoose.model("Review", reviewSchema);
