const mongoose = require("mongoose");

const pickupRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    categoryName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, enum: ["kg", "piece"], required: true },
    estimatedRate: { type: Number, required: true, min: 0 },
    estimatedAmount: { type: Number, required: true, min: 0 },
    pickupAddress: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    contactPhone: { type: String, required: true, trim: true },
    pickupDate: { type: Date, required: true },
    timeSlot: { type: String, enum: ["morning", "afternoon", "evening"], required: true },
    notes: { type: String, default: "", trim: true },
    assignedProvider: { type: mongoose.Schema.Types.ObjectId, ref: "Provider", default: null },
    status: {
      type: String,
      enum: ["pending", "accepted", "picked_up", "completed", "cancelled"],
      default: "pending",
    },
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", default: null },
    photo: { type: String, default: "" },
    donate: { type: Boolean, default: false },
    onTheWayAt: { type: Date, default: null },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, maxlength: 300, default: "" },
    otpHash: { type: String, select: false },
    otpVerifiedAt: { type: Date, default: null },
    actualWeight: { type: Number, default: 0, min: 0 },
    finalAmount: { type: Number, default: 0, min: 0 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

pickupRequestSchema.index({ user: 1, createdAt: -1 });
pickupRequestSchema.index({ status: 1, city: 1, pincode: 1 });
pickupRequestSchema.index({ assignedProvider: 1, status: 1 });

module.exports = mongoose.model("PickupRequest", pickupRequestSchema);
