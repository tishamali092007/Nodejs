const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { getDashboardStats, getUsers } = require("../controllers/adminController");
router.use(protect, authorizeRoles("admin"));
router.get("/dashboard", getDashboardStats);
router.get("/users", getUsers);
module.exports = router;
