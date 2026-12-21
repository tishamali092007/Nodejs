const mongoose = require("mongoose");
const crypto = require("crypto");
const PickupRequest = require("../models/PickupRequest");
const Category = require("../models/Category");
const Provider = require("../models/Provider");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const hashOtp = (otp) => crypto.createHash("sha256").update(String(otp)).digest("hex");
const validId = (id) => mongoose.isValidObjectId(id);

const createPickup = asyncHandler(async (req, res) => {
  const {
    category, quantity, pickupAddress, city, state, pincode,
    contactPhone, pickupDate, timeSlot, notes, photo = "", donate,
  } = req.body;
  if (photo && (!/^data:image\/(png|jpeg|webp);base64,/.test(photo) || photo.length > 1400000)) {
    throw new ApiError(400, "Photo must be a PNG, JPG or WebP under 1 MB.");
  }

  if (!category || quantity === undefined || !pickupAddress || !city || !state ||
      !pincode || !contactPhone || !pickupDate || !timeSlot) {
    throw new ApiError(400, "Please provide all required pickup details.");
  }
  if (!validId(category)) throw new ApiError(400, "Invalid category ID.");
  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty < 0.1) throw new ApiError(400, "Quantity must be at least 0.1.");
  if (!/^\d{6}$/.test(String(pincode).trim())) throw new ApiError(400, "Enter a valid 6-digit pincode.");
  if (!/^[6-9]\d{9}$/.test(String(contactPhone).trim())) throw new ApiError(400, "Enter a valid 10-digit Indian mobile number.");
  if (!["morning", "afternoon", "evening"].includes(timeSlot)) throw new ApiError(400, "Invalid time slot.");

  const date = new Date(pickupDate);
  if (Number.isNaN(date.getTime()) || date <= new Date()) throw new ApiError(400, "Pickup date must be in the future.");

  const categoryDoc = await Category.findOne({ _id: category, isActive: true });
  if (!categoryDoc) throw new ApiError(404, "Active e-waste category not found.");

  const otp = String(crypto.randomInt(100000, 1000000));
  const estimatedAmount = Math.round(categoryDoc.estimatedRate * qty * 100) / 100;
  const pickup = await PickupRequest.create({
    user: req.user._id,
    category: categoryDoc._id,
    categoryName: categoryDoc.name,
    quantity: qty,
    unit: categoryDoc.unit,
    estimatedRate: categoryDoc.estimatedRate,
    estimatedAmount,
    pickupAddress, city, state, pincode: String(pincode).trim(),
    contactPhone: String(contactPhone).trim(),
    pickupDate: date, timeSlot, notes: notes || "", photo, donate: Boolean(donate),
    otpHash: hashOtp(otp),
  });

  const data = await PickupRequest.findById(pickup._id)
    .populate("category", "name estimatedRate unit");
  res.status(201).json({
    success: true,
    message: "Pickup request created. Keep the handover OTP private until the collector arrives.",
    data,
    // Temporary MVP delivery: show OTP once because SMS integration is not configured.
    handoverOtp: process.env.NODE_ENV === "production" ? undefined : otp,
  });
});

const getMyPickups = asyncHandler(async (req, res) => {
  const pickups = await PickupRequest.find({ user: req.user._id })
    .populate("category", "name estimatedRate unit")
    .populate("assignedProvider", "businessName phone city")
    .populate("batch", "batchNumber processingStatus certificateNumber")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: pickups.length, data: pickups });
});

const getProviderPickups = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({
    user: req.user._id, verificationStatus: "approved", isActive: true, providerType: "collector",
  });
  if (!provider) throw new ApiError(403, "An approved collector account is required.");
  const pincodes = provider.serviceablePincodes.length ? provider.serviceablePincodes : [provider.pincode];
  const pickups = await PickupRequest.find({
    $or: [
      { status: "pending", pincode: { $in: pincodes } },
      { assignedProvider: provider._id },
    ],
  }).populate("user", "name email phone")
    .populate("category", "name estimatedRate unit")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: pickups.length, data: pickups });
});

const acceptPickup = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new ApiError(400, "Invalid pickup ID.");
  const provider = await Provider.findOne({
    user: req.user._id, verificationStatus: "approved", isActive: true, providerType: "collector",
  });
  if (!provider) throw new ApiError(403, "An approved collector account is required.");
  const pincodes = provider.serviceablePincodes.length ? provider.serviceablePincodes : [provider.pincode];
  const pickup = await PickupRequest.findOneAndUpdate(
    { _id: req.params.id, status: "pending", assignedProvider: null, pincode: { $in: pincodes } },
    { $set: { assignedProvider: provider._id, status: "accepted" } },
    { new: true, runValidators: true }
  ).populate("user", "name email phone").populate("category", "name estimatedRate unit");
  if (!pickup) throw new ApiError(404, "Pickup is unavailable or already assigned.");
  res.json({ success: true, message: "Pickup accepted successfully.", data: pickup });
});

const verifyPickupOtp = asyncHandler(async (req, res) => {
  const { otp } = req.body;
  if (!/^\d{6}$/.test(String(otp || ""))) throw new ApiError(400, "Enter the 6-digit handover OTP.");
  const provider = await Provider.findOne({
    user: req.user._id, verificationStatus: "approved", isActive: true, providerType: "collector",
  });
  if (!provider) throw new ApiError(403, "An approved collector account is required.");
  const pickup = await PickupRequest.findOne({
    _id: req.params.id, assignedProvider: provider._id, status: "accepted",
  }).select("+otpHash");
  if (!pickup) throw new ApiError(404, "Accepted pickup not found.");
  if (!pickup.otpHash || pickup.otpHash !== hashOtp(otp)) throw new ApiError(400, "Incorrect handover OTP.");
  pickup.otpHash = undefined;
  pickup.otpVerifiedAt = new Date();
  pickup.status = "picked_up";
  await pickup.save();
  res.json({ success: true, message: "OTP verified. Pickup marked as collected.", data: pickup });
});

const completePickup = asyncHandler(async (req, res) => {
  const actualWeight = Number(req.body.actualWeight);
  if (!Number.isFinite(actualWeight) || actualWeight <= 0) throw new ApiError(400, "Enter a valid actual weight.");
  const provider = await Provider.findOne({
    user: req.user._id, verificationStatus: "approved", isActive: true, providerType: "collector",
  });
  if (!provider) throw new ApiError(403, "An approved collector account is required.");
  const pickup = await PickupRequest.findOne({
    _id: req.params.id, assignedProvider: provider._id, status: "picked_up",
  });
  if (!pickup) throw new ApiError(404, "Collected pickup not found or OTP is not verified.");

  const user = await User.findById(pickup.user);
  if (!user) throw new ApiError(404, "Customer account not found.");
  const amount = Math.round(actualWeight * pickup.estimatedRate * 100) / 100;

  // Save pickup and wallet ledger entry together using a MongoDB transaction.
  const credit = !pickup.donate;
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      pickup.actualWeight = actualWeight;
      pickup.finalAmount = amount;
      pickup.status = "completed";
      pickup.completedAt = new Date();
      await pickup.save({ session });
      if (!credit) return;
      user.walletBalance = Math.round(((user.walletBalance || 0) + amount) * 100) / 100;
      await user.save({ session });
      await Transaction.create([{
        user: user._id, pickup: pickup._id, type: "credit", amount,
        description: `E-waste buyback for pickup ${pickup._id}`,
        reference: `PICKUP-${pickup._id}`,
      }], { session });
    });
  } catch (error) {
    if (error.code !== 20) throw error; // standalone MongoDB has no transactions
    const done = await PickupRequest.findOneAndUpdate(
      { _id: pickup._id, status: "picked_up" },
      { status: "completed", actualWeight, finalAmount: amount, completedAt: new Date() }
    );
    if (!done) throw new ApiError(409, "Pickup is already completed.");
    if (credit) {
    await Transaction.create({ user: user._id, pickup: pickup._id, type: "credit", amount,
      description: `E-waste buyback for pickup ${pickup._id}`, reference: `PICKUP-${pickup._id}` });
    await User.updateOne({ _id: user._id }, { $inc: { walletBalance: amount } });
    }
  } finally {
    await session.endSession();
  }

  res.json({
    success: true,
    message: "Pickup completed and buyback amount credited to customer wallet.",
    data: { pickup, walletBalance: user.walletBalance },
  });
});

const cancelPickup = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new ApiError(400, "Invalid pickup ID.");
  const pickup = await PickupRequest.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: "pending" },
    { $set: { status: "cancelled", otpHash: undefined } },
    { new: true }
  );
  if (!pickup) throw new ApiError(404, "Pending pickup not found or cannot be cancelled.");
  res.json({ success: true, message: "Pickup cancelled successfully.", data: pickup });
});

const renewOtp = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new ApiError(400, "Invalid pickup ID.");
  const otp = String(crypto.randomInt(100000, 1000000));
  const pickup = await PickupRequest.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: { $in: ["pending", "accepted"] } },
    { otpHash: hashOtp(otp) }
  );
  if (!pickup) throw new ApiError(404, "No open pickup found.");
  res.json({ success: true, handoverOtp: otp });
});
const onTheWay = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id, verificationStatus: "approved", isActive: true });
  const pickup = provider && await PickupRequest.findOneAndUpdate(
    { _id: req.params.id, assignedProvider: provider._id, status: "accepted" }, { onTheWayAt: new Date() });
  if (!pickup) throw new ApiError(404, "Accepted pickup not found.");
  res.json({ success: true });
});
const reviewPickup = asyncHandler(async (req, res) => {
  const rating = Number(req.body.rating);
  if (![1, 2, 3, 4, 5].includes(rating)) throw new ApiError(400, "Rating must be 1 to 5.");
  const pickup = await PickupRequest.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: "completed" },
    { rating, review: String(req.body.review || "").slice(0, 300) });
  if (!pickup) throw new ApiError(404, "Completed pickup not found.");
  res.json({ success: true });
});
const getAllPickups = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    const allowed = ["pending", "accepted", "picked_up", "completed", "cancelled"];
    if (!allowed.includes(req.query.status)) throw new ApiError(400, "Invalid pickup status.");
    filter.status = req.query.status;
  }
  const pickups = await PickupRequest.find(filter)
    .populate("user", "name email phone")
    .populate("category", "name estimatedRate unit")
    .populate("assignedProvider", "businessName phone city")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: pickups.length, data: pickups });
});

module.exports = {
  createPickup, getMyPickups, getProviderPickups, acceptPickup,
  verifyPickupOtp, completePickup, cancelPickup, getAllPickups, renewOtp, onTheWay, reviewPickup,
};
