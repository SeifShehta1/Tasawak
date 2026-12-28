const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  label: {
    type: String, trim: true, default: "البيت" 
  },
  recipientName: {
    type: String, required: true, trim: true 
  },
  phone: { 
    type: String, required: true, match: /^01[0125]\d{8}$/ 
  },
  governorate: { 
    type: String, required: true, trim: true 
  },
  city: { 
    type: String, required: true, trim: true 
  },
  street: { 
    type: String, required: true, trim: true 
  },
  details: { 
    type: String, trim: true, default: "" 
  },
});

const userSchema = new mongoose.Schema({
  googleId: { 
    type: String, required: true, unique: true 
  },
  email: { 
    type: String, required: true, unique: true, lowercase: true, trim: true 
  },
  fullName: { 
    type: String, required: true, trim: true 
  },
  avatarUrl: {
    type: String, default: null 
  },
  phone: { 
    type: String, match: /^01[0125]\d{8}$/, default: null 
  },
  role: { 
    type: String, enum: ["customer", "admin"], default: "customer" 
  },
  addresses: [addressSchema],
  isBlocked: { 
    type: Boolean, default: false 
  },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
