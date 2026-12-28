const mongoose = require("mongoose");
const Counter = require("./Counter");

const ORDER_STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

const orderItemSchema = new mongoose.Schema({
  product: { 
    type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true 
  },
  variantId: { 
    type: mongoose.Schema.Types.ObjectId, required: true 
  },
  name: { 
    type: String, required: true 
  },
  image: { 
    type: String, default: null 
  },
  size: { 
    type: String, default: null 
  },
  color: { 
    type: String, default: null 
  },
  originalPrice: { 
    type: Number, required: true, min: 0 
  },
  unitPrice: { 
    type: Number, required: true, min: 0 
  },  
  quantity: { 
    type: Number, required: true, min: 1 
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: Number, unique: true 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, ref: "User", required: true 
  },
  items: {
    type: [orderItemSchema],
    validate: { validator: (v) => v.length > 0, message: "Order is empty" },
  },
  shippingAddress: {
    recipientName: { 
      type: String, required: true 
    },
    phone: { 
      type: String, required: true 
    },
    governorate: { 
      type: String, required: true 
    },
    city: { 
      type: String, required: true 
    },
    street: { 
      type: String, required: true 
    },
    details: { 
      type: String, default: "" 
    },
  },
  subtotal: { 
    type: Number, min: 0 
  },
  shippingFee: { 
    type: Number, required: true, min: 0, default: 0 
  },
  total: { 
    type: Number, min: 0 
  },
  paymentMethod: { 
    type: String, enum: ["cod", "instapay", "vodafone_cash"], default: "cod" 
  },
  paymentStatus: { 
    type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" 
  },
  status: { 
    type: String, enum: ORDER_STATUSES, default: "pending" 
  },
  statusHistory: [{
    _id: false,
    status: { 
      type: String, enum: ORDER_STATUSES 
    },
    changedBy: { 
      type: mongoose.Schema.Types.ObjectId, ref: "User", default: null 
    },
    changedAt: { 
      type: Date, default: Date.now 
    },
  }],
  adminNote: { type: String, default: "" },
}, { timestamps: true });

orderSchema.pre("validate", function () {
  this.subtotal = this.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  this.total = this.subtotal + this.shippingFee;
});

orderSchema.pre("save", async function () {
  if (this.isNew) {
    this.orderNumber = await Counter.next("order");
    this.statusHistory = [{ status: this.status, changedBy: this.user }];
  }
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
