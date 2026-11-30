const express = require("express");

const router = express.Router();

const {
  getProfile,
  updateProfile,
} = require("../controllers/userController");

const {
  verifyToken,
  verifyCustomer,
} = require("../middleware/authMiddleware");

// Get customer profile
router.get(
  "/profile",
  verifyToken,
  verifyCustomer,
  getProfile
);

// Update customer profile
router.put(
  "/profile",
  verifyToken,
  verifyCustomer,
  updateProfile
);

module.exports = router;