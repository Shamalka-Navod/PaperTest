
const express = require("express");

const router = express.Router();

const {
  verifyToken,
  verifyCustomer,
} = require("../middleware/authMiddleware");

const {
  createOrder,
  getMyOrders,
  getOrderById,
} = require("../controllers/orderController");

// Customer Authentication
router.use(verifyToken, verifyCustomer);

// Create new order
router.post("/", createOrder);

// Get all customer orders
router.get("/", getMyOrders);

// Get single order
router.get("/:id", getOrderById);

module.exports = router;
