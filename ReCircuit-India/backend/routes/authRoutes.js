const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

const limit = require("../middleware/rateLimit");
router.post("/register", limit(10), registerUser);
router.post("/login", limit(10), loginUser);

router.get("/me", protect, getMe);

module.exports = router;