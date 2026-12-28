const mongoose = require("mongoose");

// We don't store the product price in the cart, because it can change later. Instead, we calculate the total price when needed by cart.
const cartItemSchema = new mongoose.Schema({
  product: { 
    type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true 
  },
  variantId: { 
    type: mongoose.Schema.Types.ObjectId, required: true 
  },
  quantity: { 
    type: Number, required: true, min: 1, max: 20, default: 1,
    validate: { validator: Number.isInteger, message: "quantity must be an integer" } 
  },
});

const cartSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true 
  },
  items: [cartItemSchema],
}, { timestamps: true });

module.exports = mongoose.model("Cart", cartSchema);
