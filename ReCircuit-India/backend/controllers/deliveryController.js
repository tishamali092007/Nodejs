const crypto = require("crypto");
const Batch = require("../models/Batch");
const Provider = require("../models/Provider");
const PickupRequest = require("../models/PickupRequest");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const approved = { verificationStatus: "approved", isActive: true };

const getRecyclers = asyncHandler(async (req, res) => {
  const data = await Provider.find({ ...approved, providerType: "recycler" }).select("businessName city");
  res.json({ success: true, data });
});

// Collector hands all completed, undelivered kg pickups to one recycler.
const deliver = asyncHandler(async (req, res) => {
  const collector = await Provider.findOne({ ...approved, user: req.user._id, providerType: "collector" });
  if (!collector) throw new ApiError(403, "An approved collector account is required.");
  const recycler = await Provider.findOne({ ...approved, _id: String(req.body.recyclerId), providerType: "recycler" });
  if (!recycler) throw new ApiError(404, "Approved recycler not found.");
  const filter = { assignedProvider: collector._id, status: "completed", unit: "kg", batch: null };
  const pickups = await PickupRequest.find(filter);
  if (!pickups.length) throw new ApiError(400, "No completed pickups are waiting for delivery.");
  const batch = new Batch({
    recycler: recycler._id,
    batchNumber: `RCB-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
    materialType: [...new Set(pickups.map((p) => p.categoryName))].join(", "),
    pickupRequests: pickups.map((p) => p._id),
    totalWeight: Math.max(0.1, pickups.reduce((sum, p) => sum + p.actualWeight, 0)),
  });
  const claimed = await PickupRequest.updateMany(
    { _id: { $in: batch.pickupRequests }, batch: null }, { batch: batch._id });
  if (claimed.modifiedCount !== pickups.length) {
    await PickupRequest.updateMany({ batch: batch._id }, { batch: null });
    throw new ApiError(409, "Pickups changed. Please try again.");
  }
  await batch.save();
  res.status(201).json({ success: true, data: batch });
});

module.exports = { getRecyclers, deliver };
