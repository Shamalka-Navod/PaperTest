const express = require("express");

const router = express.Router();

const {
  adminLogin,
  createAdmin,
  getDashboardStats,
} = require("../controllers/adminController");

// POST /api/admin/login
router.post("/login", adminLogin);
// POST /api/admin/create
router.post("/create", createAdmin);
// Dashboard Statistics
router.get("/dashboard-stats", getDashboardStats);
module.exports = router;