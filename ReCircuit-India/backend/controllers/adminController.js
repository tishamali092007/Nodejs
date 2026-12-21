const User = require("../models/User");
const Provider = require("../models/Provider");
const PickupRequest = require("../models/PickupRequest");
const Transaction = require("../models/Transaction");
const asyncHandler = require("../utils/asyncHandler");

const getDashboardStats = asyncHandler(async (req, res) => {
  const [users, providers, pendingProviders, pickups, pendingPickups, completedPickups, payout] =
    await Promise.all([
      User.countDocuments({ role: "user" }),
      Provider.countDocuments(),
      Provider.countDocuments({ verificationStatus: "pending" }),
      PickupRequest.countDocuments(),
      PickupRequest.countDocuments({ status: "pending" }),
      PickupRequest.countDocuments({ status: "completed" }),
      Transaction.aggregate([
        { $match: { type: "credit", status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);
  res.json({
    success: true,
    data: {
      totalUsers: users,
      totalProviders: providers,
      pendingProviderApplications: pendingProviders,
      totalPickups: pickups,
      pendingPickups,
      completedPickups,
      totalCustomerBuyback: payout[0]?.total || 0,
    },
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const filter = {};
  if (req.query.role && ["user", "provider", "admin"].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.search) {
    const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ name: { $regex: escaped, $options: "i" } }, { email: { $regex: escaped, $options: "i" } }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).select("name email phone role isActive walletBalance createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data: users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

module.exports = { getDashboardStats, getUsers };
