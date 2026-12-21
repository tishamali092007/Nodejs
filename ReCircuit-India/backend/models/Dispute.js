const mongoose = require("mongoose");
module.exports = mongoose.model("Dispute", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  pickup: { type: mongoose.Schema.Types.ObjectId, ref: "PickupRequest", required: true },
  message: { type: String, required: true, maxlength: 500 },
  status: { type: String, enum: ["open", "resolved"], default: "open" },
  reply: { type: String, default: "", maxlength: 500 },
}, { timestamps: true }));
