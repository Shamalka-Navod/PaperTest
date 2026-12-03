const express = require("express");
const router = express.Router();

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

const c = require("../controllers/adminManagementController");

router.use(verifyToken, verifyAdmin);

// Existing stock routes
router.get("/stock", c.getStock);
router.post("/stock/adjust", c.adjustStock);
router.delete("/stock/history", c.clearStockHistory);

// Existing supplier routes
router.get("/suppliers", c.getSuppliers);
router.post("/suppliers", c.saveSupplier);
router.put("/suppliers/:id", c.saveSupplier);
router.delete("/suppliers/:id", c.deleteSupplier);

// Existing order routes
router.get("/orders", c.getAdminOrders);
router.patch("/orders/:id/status", c.updateAdminOrder);
router.delete("/orders/:id", c.deleteCancelledOrder);

// Customer routes
router.get("/customers", c.getCustomers);
router.get("/customers/:id", c.getCustomerDetails);
router.patch("/customers/:id/status", c.updateCustomerStatus);

// Payment routes
router.get("/payments", c.getPayments);
router.patch("/payments/:id/status", c.updatePaymentStatus);

// NEW: Payment Methods
router.get("/payment-methods", c.getPaymentMethods);
router.put("/payment-methods/:key", c.savePaymentMethod);

// Existing reports/settings
router.get("/reports", c.getReports);
router.get("/settings/shop", c.getShopSettings);
router.put("/settings/shop", c.saveShopSettings);

module.exports = router;