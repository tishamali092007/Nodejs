const router = require("express").Router();
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const Category = require("../models/Category");
const Pickup = require("../models/PickupRequest");
const Dispute = require("../models/Dispute");
const ApiError = require("../utils/ApiError");
const h = require("../utils/asyncHandler");
const limit = require("../middleware/rateLimit");
const { protect } = require("../middleware/authMiddleware");
const only = require("../middleware/roleMiddleware");
const env = require("../config/env");
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const ok = (res, data) => res.json({ success: true, data });

router.post("/auth/forgot-password", limit(5), h(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || "").toLowerCase().trim() });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne({ _id: user._id }, { resetHash: sha(token), resetExpires: Date.now() + 30 * 60000 });
    const link = `${env.CLIENT_URL}/reset?token=${token}`;
    if (process.env.SMTP_URL) {
      nodemailer.createTransport(process.env.SMTP_URL).sendMail({
        from: process.env.MAIL_FROM, to: user.email, subject: "Reset your ReCircuit password",
        text: `Reset your password within 30 minutes: ${link}`,
      }).catch((e) => console.error("Mail failed:", e.message));
    } else if (process.env.NODE_ENV === "development") console.log("Password reset link:", link);
  }
  ok(res, "If that email is registered, a reset link has been sent.");
}));
router.post("/auth/reset-password", limit(5), h(async (req, res) => {
  const { token, password } = req.body;
  if (String(password || "").length < 8) throw new ApiError(400, "Password must be at least 8 characters.");
  const user = await User.findOne({ resetHash: sha(String(token || "")), resetExpires: { $gt: new Date() } });
  if (!user) throw new ApiError(400, "Reset link is invalid or expired.");
  Object.assign(user, { password: String(password), resetHash: undefined, resetExpires: undefined, tokensValidAfter: new Date() });
  await user.save();
  ok(res, "Password updated. Please log in.");
}));
router.post("/auth/logout", protect, h(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { tokensValidAfter: new Date() });
  ok(res, true);
}));
router.get("/account", protect, (req, res) => ok(res, { accountType: req.user.accountType, addresses: req.user.addresses }));
router.put("/account", protect, h(async (req, res) => {
  const { accountType, addresses } = req.body;
  if (accountType) req.user.accountType = accountType;
  if (Array.isArray(addresses)) req.user.addresses = addresses.slice(0, 10);
  await req.user.save();
  ok(res, { accountType: req.user.accountType, addresses: req.user.addresses });
}));
router.post("/pickups/estimate", h(async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items.slice(0, 20) : [];
  const cats = await Category.find({ _id: { $in: items.map((i) => String(i.category)) }, isActive: true });
  const lines = items.map((i) => {
    const c = cats.find((x) => x.id === i.category), q = Number(i.quantity);
    if (!c || !(q > 0)) throw new ApiError(400, "Invalid item.");
    return { name: c.name, quantity: q, amount: Math.round(q * c.estimatedRate * 100) / 100 };
  });
  ok(res, { lines, total: lines.reduce((s, l) => s + l.amount, 0) });
}));
router.get("/disputes", protect, only("user", "admin"), h(async (req, res) => {
  ok(res, await Dispute.find(req.user.role === "admin" ? {} : { user: req.user._id })
    .populate("pickup", "categoryName").populate("user", "name").sort({ createdAt: -1 }).limit(100));
}));
router.post("/disputes", protect, only("user"), h(async (req, res) => {
  const pickup = await Pickup.findOne({ _id: String(req.body.pickup), user: req.user._id });
  if (!pickup) throw new ApiError(404, "Pickup not found.");
  ok(res, await Dispute.create({ user: req.user._id, pickup: pickup._id, message: req.body.message }));
}));
router.patch("/disputes/:id", protect, only("admin"), h(async (req, res) => {
  ok(res, await Dispute.findByIdAndUpdate(req.params.id, { status: "resolved", reply: String(req.body.reply || "").slice(0, 500) }));
}));
router.get("/analytics", protect, only("admin"), h(async (req, res) => {
  const rows = await Pickup.aggregate([
    { $match: { status: "completed", unit: "kg" } },
    { $group: { _id: "$categoryName", kg: { $sum: "$actualWeight" }, value: { $sum: "$finalAmount" } } },
    { $sort: { kg: -1 } },
  ]);
  ok(res, rows);
}));
module.exports = router;
