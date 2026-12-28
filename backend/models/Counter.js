const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: { 
    type: String, required: true 
  },
  value: { 
    type: Number, default: 1000 
  },
});

counterSchema.statics.next = async function (name) {
  const counter = await this.findOneAndUpdate(
    { _id: name },
    [{ $set: { value: { $add: [{ $ifNull: ["$value", 1000] }, 1] } } }],
    { upsert: true, returnDocument: "after", updatePipeline: true }
  );
  return counter.value;
};

module.exports = mongoose.model("Counter", counterSchema);
