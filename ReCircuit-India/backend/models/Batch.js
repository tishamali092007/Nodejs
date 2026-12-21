const mongoose = require("mongoose");

const batchSchema = new mongoose.Schema(
  {
    batchNumber: { type: String, required: true, unique: true },
    recycler: { type: mongoose.Schema.Types.ObjectId, ref: "Provider", required: true },
    pickupRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "PickupRequest" }],
    materialType: { type: String, required: true, trim: true },
    totalWeight: { type: Number, required: true, min: 0.1 },
    processingStatus: {
      type: String,
      enum: ["received", "processing", "recycled", "certified"],
      default: "received",
    },
    certificateNumber: { type: String, default: "" },
    certificateIssuedAt: { type: Date, default: null },
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Batch", batchSchema);
