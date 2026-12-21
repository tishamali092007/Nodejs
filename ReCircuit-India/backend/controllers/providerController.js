const Provider = require("../models/Provider");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

// Submit provider application
const applyAsProvider = asyncHandler(async (req, res) => {
  const {
    providerType,
    businessName,
    contactPerson,
    phone,
    address,
    city,
    state,
    pincode,
    serviceablePincodes,
    documents,
    cpcbRegistrationNumber,
    spcbAuthorizationNumber,
  } = req.body;

  if (
    !providerType ||
    !businessName ||
    !contactPerson ||
    !phone ||
    !address ||
    !city ||
    !state ||
    !pincode
  ) {
    throw new ApiError(400, "Please provide all required fields.");
  }

  if (!["collector", "recycler"].includes(providerType)) {
    throw new ApiError(400, "Invalid provider type.");
  }

  const existingProvider = await Provider.findOne({
    user: req.user._id,
  });

  if (existingProvider) {
    throw new ApiError(409, "You have already submitted a provider application.");
  }

  const provider = await Provider.create({
    user: req.user._id,
    providerType,
    businessName,
    contactPerson,
    phone,
    address,
    city,
    state,
    pincode,
    serviceablePincodes: Array.isArray(serviceablePincodes)
      ? serviceablePincodes
      : [],
    documents: Array.isArray(documents) ? documents : [],
    cpcbRegistrationNumber,
    spcbAuthorizationNumber,
    verificationStatus: "pending",
  });

  await User.findByIdAndUpdate(req.user._id, {
    role: "provider",
  });

  res.status(201).json({
    success: true,
    message: "Provider application submitted successfully.",
    data: provider,
  });
});

// Get logged-in provider profile
const getMyProviderProfile = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({
    user: req.user._id,
  }).populate("user", "name email role");

  if (!provider) {
    throw new ApiError(404, "Provider profile not found.");
  }

  res.status(200).json({
    success: true,
    data: provider,
  });
});

// Admin: Get all provider applications
const getAllProviders = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.status) {
    const allowedStatuses = [
      "pending",
      "approved",
      "rejected",
      "suspended",
    ];

    if (!allowedStatuses.includes(req.query.status)) {
      throw new ApiError(400, "Invalid verification status.");
    }

    filter.verificationStatus = req.query.status;
  }

  const providers = await Provider.find(filter)
    .populate("user", "name email role")
    .populate("verifiedBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: providers.length,
    data: providers,
  });
});

// Admin: Approve, reject or suspend provider
const updateProviderVerification = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;

  const allowedStatuses = ["approved", "rejected", "suspended"];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(
      400,
      "Status must be approved, rejected or suspended."
    );
  }

  if (status === "rejected" && !rejectionReason?.trim()) {
    throw new ApiError(
      400,
      "Please provide a rejection reason."
    );
  }

  const provider = await Provider.findById(req.params.id);

  if (!provider) {
    throw new ApiError(404, "Provider application not found.");
  }

  provider.verificationStatus = status;
  provider.verifiedBy = req.user._id;
  provider.verifiedAt = new Date();
  provider.rejectionReason =
    status === "rejected" ? rejectionReason.trim() : "";

  if (status === "suspended") {
    provider.isActive = false;
  } else {
    provider.isActive = true;
  }

  await provider.save();

  const updatedProvider = await Provider.findById(provider._id)
    .populate("user", "name email role")
    .populate("verifiedBy", "name email");

  res.status(200).json({
    success: true,
    message: `Provider ${status} successfully.`,
    data: updatedProvider,
  });
});

module.exports = {
  applyAsProvider,
  getMyProviderProfile,
  getAllProviders,
  updateProviderVerification,
};
