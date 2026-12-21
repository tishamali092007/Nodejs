const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");

const getWallet = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id })
    .populate("pickup", "categoryName status")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({
    success: true,
    data: { balance: req.user.walletBalance || 0, transactions },
  });
});

const withdraw = asyncHandler(async (req, res) => {
  const amount = Math.round(Number(req.body.amount) * 100) / 100;
  const upi = String(req.body.upi || "").trim();
  if (!(amount >= 10)) throw new ApiError(400, "Minimum withdrawal is ₹10.");
  if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)) throw new ApiError(400, "Enter a valid UPI ID.");
  const user = await User.findOneAndUpdate(
    { _id: req.user._id, walletBalance: { $gte: amount } }, { $inc: { walletBalance: -amount } });
  if (!user) throw new ApiError(400, "Not enough balance.");
  await Transaction.create({ user: user._id, type: "debit", amount, status: "pending",
    description: `Withdrawal to ${upi}`, reference: `WD-${Date.now()}-${user._id}` });
  res.status(201).json({ success: true });
});
const getPayouts = asyncHandler(async (req, res) => {
  const data = await Transaction.find({ type: "debit", status: "pending" }).populate("user", "name email");
  res.json({ success: true, data });
});
const settlePayout = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["completed", "failed"].includes(status)) throw new ApiError(400, "Invalid status.");
  const t = await Transaction.findOneAndUpdate({ _id: req.params.id, type: "debit", status: "pending" }, { status });
  if (!t) throw new ApiError(404, "Pending request not found.");
  if (status === "failed") await User.updateOne({ _id: t.user }, { $inc: { walletBalance: t.amount } });
  res.json({ success: true });
});
module.exports = { getWallet, withdraw, getPayouts, settlePayout };
