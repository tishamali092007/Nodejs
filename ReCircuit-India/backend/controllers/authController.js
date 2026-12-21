
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const env = require("../config/env");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

// Register new user
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role = "user" } = req.body;

  // Check required fields
  if (!name || !email || !password) {
    throw new ApiError(
      400,
      "Please provide name, email and password"
    );
  }

  // Validate password length
  if (password.length < 8) {
    throw new ApiError(
      400,
      "Password must be at least 8 characters"
    );
  }

  if (!["user", "provider"].includes(role)) {
    throw new ApiError(400, "Account role must be user or provider.");
  }

  // Check existing user
  const existingUser = await User.findOne({
    email: email.toLowerCase().trim(),
  });

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role,
  });

  // Generate token
  const token = generateToken(user._id);

  // Send response
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

// Login user
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check required fields
  if (!email || !password) {
    throw new ApiError(
      400,
      "Please provide email and password"
    );
  }

  // Find user and include password
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Verify password
  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid email or password");
  }

  // Check account status
  if (!user.isActive) {
    throw new ApiError(403, "Your account is inactive");
  }

  // Generate JWT token
  const token = generateToken(user._id);

  // Send response
  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

// Get current logged-in user
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      isVerified: req.user.isVerified,
    },
  });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
};