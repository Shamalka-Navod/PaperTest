const express = require("express");

const router = express.Router();

const {
  login,
  register,
} = require("../controllers/authController");

// Unified Login
router.post("/login", login);

// Customer Registration
router.post("/register", register);

module.exports = router;