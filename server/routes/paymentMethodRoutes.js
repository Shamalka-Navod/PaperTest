const express = require("express");
const router = express.Router();

const c = require("../controllers/adminManagementController");

// Customer Checkout සඳහා enabled payment methods පමණක්
router.get("/", c.getActivePaymentMethods);

module.exports = router;