
const mongoose = require("mongoose");

const pickupSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0.1,
    },

    unit: {
      type: String,
      enum: ["kg", "piece"],
      required: true,
    },

    estimatedRate: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    actualQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },

    finalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    scheduledDate: {
      type: Date,
      required: true,
    },

    preferredTimeSlot: {
      type: String,
      required: true,
      enum: ["morning", "afternoon", "evening"],
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "scheduled",
        "picked_up",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    assignedProvider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pickup", pickupSchema);
