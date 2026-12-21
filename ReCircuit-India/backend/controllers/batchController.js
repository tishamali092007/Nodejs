const crypto = require("crypto");
const Batch = require("../models/Batch");
const Provider = require("../models/Provider");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const getMyBatches = asyncHandler(async (req, res) => {
  const recycler = await Provider.findOne({
    user: req.user._id, providerType: "recycler",
    verificationStatus: "approved", isActive: true,
  });
  if (!recycler) throw new ApiError(403, "An approved recycler account is required.");
  const batches = await Batch.find({ recycler: recycler._id })
    .populate("pickupRequests", "categoryName actualWeight status")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: batches.length, data: batches });
});

const createBatch = asyncHandler(async (req, res) => {
  const { materialType, totalWeight, notes } = req.body;
  const weight = Number(totalWeight);
  if (!materialType || !Number.isFinite(weight) || weight <= 0) {
    throw new ApiError(400, "Material type and valid total weight are required.");
  }
  const recycler = await Provider.findOne({
    user: req.user._id, providerType: "recycler",
    verificationStatus: "approved", isActive: true,
  });
  if (!recycler) throw new ApiError(403, "An approved recycler account is required.");
  const batch = await Batch.create({
    recycler: recycler._id,
    batchNumber: `RCB-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
    materialType, totalWeight: weight, notes: notes || "",
  });
  res.status(201).json({ success: true, message: "Recycling batch created.", data: batch });
});

const updateBatchStatus = asyncHandler(async (req, res) => {
  const allowed = ["received", "processing", "recycled", "certified"];
  const { processingStatus } = req.body;
  if (!allowed.includes(processingStatus)) throw new ApiError(400, "Invalid batch status.");
  const recycler = await Provider.findOne({
    user: req.user._id, providerType: "recycler",
    verificationStatus: "approved", isActive: true,
  });
  if (!recycler) throw new ApiError(403, "An approved recycler account is required.");
  const batch = await Batch.findOne({ _id: req.params.id, recycler: recycler._id });
  if (!batch) throw new ApiError(404, "Batch not found.");
  const order = ["received", "processing", "recycled", "certified"];
  if (order.indexOf(processingStatus) !== order.indexOf(batch.processingStatus) + 1) {
    throw new ApiError(400, "Batch status must move one step forward.");
  }
  batch.processingStatus = processingStatus;
  if (processingStatus === "certified") {
    batch.certificateNumber = `RC-CERT-${Date.now()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    batch.certificateIssuedAt = new Date();
  }
  await batch.save();
  res.json({ success: true, message: "Batch updated.", data: batch });
});

module.exports = { getMyBatches, createBatch, updateBatchStatus };
