const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String, required: [true, "Email is required"], unique: true,
      lowercase: true, trim: true,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    phone: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["user", "provider", "admin"], default: "user" },
    walletBalance: { type: Number, default: 0, min: 0 },
    accountType: { type: String, enum: ["individual", "society", "bulk"], default: "individual" },
    addresses: [{ label: String, pickupAddress: String, city: String, state: String, pincode: String }],
    tokensValidAfter: { type: Date, select: true },
    resetHash: { type: String, select: false },
    resetExpires: { type: Date, select: false },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
