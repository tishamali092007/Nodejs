const express = require("express");
const router = express.Router();
const {
  createPickup, getMyPickups, getProviderPickups, acceptPickup,
  verifyPickupOtp, completePickup, cancelPickup, getAllPickups, renewOtp, onTheWay, reviewPickup,
} = require("../controllers/pickupController");
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.use(protect);
router.post("/", authorizeRoles("user"), createPickup);
router.get("/my", authorizeRoles("user"), getMyPickups);
router.patch("/:id/cancel", authorizeRoles("user"), cancelPickup);
router.get("/provider", authorizeRoles("provider"), getProviderPickups);
router.patch("/:id/accept", authorizeRoles("provider"), acceptPickup);
router.post("/:id/verify-otp", require("../middleware/rateLimit")(5), authorizeRoles("provider"), verifyPickupOtp);
router.patch("/:id/complete", authorizeRoles("provider"), completePickup);
router.get("/admin", authorizeRoles("admin"), getAllPickups);

router.post("/:id/otp", authorizeRoles("user"), renewOtp);

router.patch("/:id/on-the-way", authorizeRoles("provider"), onTheWay);
router.post("/:id/review", authorizeRoles("user"), reviewPickup);

const d = require("../controllers/deliveryController");
router.get("/recyclers", authorizeRoles("provider"), d.getRecyclers);
router.post("/deliver", authorizeRoles("provider"), d.deliver);

module.exports = router;
