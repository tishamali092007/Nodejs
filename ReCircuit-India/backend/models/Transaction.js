const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    pickup: { type: mongoose.Schema.Types.ObjectId, ref: "PickupRequest", default: null },
    type: { type: String, enum: ["credit", "debit"], required: true },
    amount: { type: Number, required: true, min: 0.01 },
    status: { type: String, enum: ["completed", "pending", "failed"], default: "completed" },
    description: { type: String, required: true, trim: true },
    reference: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
