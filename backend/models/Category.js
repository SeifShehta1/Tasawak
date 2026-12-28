const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  name: { 
    type: String, required: true, unique: true, trim: true 
  },       
  slug: { 
    type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]+$/ 
  },                          
  parent: { 
    type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null 
  }, 
  imageUrl: { 
    type: String, default: null 
  },
  sortOrder: { 
    type: Number, default: 0 
  },
  isActive: { 
    type: Boolean, default: true 
  },
}, { timestamps: true });

categorySchema.index({ parent: 1, sortOrder: 1 });

module.exports = mongoose.model("Category", categorySchema);
