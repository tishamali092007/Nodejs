const express = require("express");
const router = express.Router();

const {
  applyAsProvider,
  getMyProviderProfile,
  getAllProviders,
  updateProviderVerification,
} = require("../controllers/providerController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Provider routes
router.post("/apply", protect, applyAsProvider);
router.get("/me", protect, getMyProviderProfile);

// Admin-only routes
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  getAllProviders
);

router.patch(
  "/admin/:id/verification",
  protect,
  authorizeRoles("admin"),
  updateProviderVerification
);

module.exports = router;
