
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// =====================================================
// ADMIN LOGIN
// =====================================================

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const [admins] = await db.execute(
      "SELECT * FROM admins WHERE email = ? LIMIT 1",
      [email]
    );

    if (admins.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const admin = admins[0];

    const passwordMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        id: admin.id,
        firstName: admin.first_name,
        lastName: admin.last_name,
        email: admin.email,
        phone: admin.phone,
        profileImage: admin.profile_image,
      },
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// =====================================================
// CREATE ADMIN
// =====================================================

const createAdmin = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
    } = req.body;

    if (!firstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, email and password are required",
      });
    }

    const [existingAdmin] = await db.execute(
      "SELECT id FROM admins WHERE email = ?",
      [email]
    );

    if (existingAdmin.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Admin with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      `INSERT INTO admins
      (first_name, last_name, email, phone, password)
      VALUES (?, ?, ?, ?, ?)`,
      [
        firstName,
        lastName || "",
        email,
        phone || "",
        hashedPassword,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      adminId: result.insertId,
    });
  } catch (error) {
    console.error("Create Admin Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// =====================================================
// ADMIN DASHBOARD STATISTICS
// =====================================================

const getDashboardStats = async (req, res) => {
  try {
    // Total Products
    const [products] = await db.execute(
      `SELECT COUNT(*) AS totalProducts
       FROM products
       WHERE status = 'active'`
    );

    // Total Categories
    const [categories] = await db.execute(
      `SELECT COUNT(*) AS totalCategories
       FROM categories
       WHERE status = 'active'`
    );

    // Total Customers
    const [customers] = await db.execute(
      `SELECT COUNT(*) AS totalCustomers
       FROM users`
    );

    // =================================================
    // TOTAL ORDERS
    // Cancelled orders are NOT included
    // =================================================

    const [orders] = await db.execute(
      `SELECT COUNT(*) AS totalOrders
       FROM orders
       WHERE LOWER(COALESCE(order_status, '')) <> 'cancelled'`
    );

    // =================================================
    // PENDING ORDERS
    // Cancelled orders are NOT included
    // =================================================

    const [pendingOrders] = await db.execute(
      `SELECT COUNT(*) AS pendingOrders
       FROM orders
       WHERE LOWER(COALESCE(order_status, '')) = 'pending'`
    );

    // =================================================
    // TOTAL SALES
    // Cancelled orders are NOT included
    // =================================================

    const [sales] = await db.execute(
      `SELECT COALESCE(SUM(total), 0) AS totalSales
       FROM orders
       WHERE LOWER(COALESCE(order_status, '')) <> 'cancelled'`
    );

    // =================================================
    // LOW STOCK PRODUCTS
    // Supports products with weight variants
    // =================================================

    const [lowStock] = await db.execute(
      `SELECT COUNT(*) AS lowStockProducts
       FROM products p
       WHERE p.status = 'active'
       AND (
         (
           NOT EXISTS (
             SELECT 1
             FROM product_variants pv
             WHERE pv.product_id = p.id
           )
           AND p.stock_quantity <= 5
         )
         OR EXISTS (
           SELECT 1
           FROM product_variants pv
           WHERE pv.product_id = p.id
           AND pv.status = 'active'
           AND pv.stock_quantity <= 5
         )
       )`
    );

    // Send dashboard statistics
    res.status(200).json({
      success: true,
      stats: {
        totalProducts: Number(products[0].totalProducts),
        totalCategories: Number(categories[0].totalCategories),
        totalCustomers: Number(customers[0].totalCustomers),

        // Cancelled orders excluded
        totalOrders: Number(orders[0].totalOrders),

        // Only pending orders
        pendingOrders: Number(pendingOrders[0].pendingOrders),

        // Cancelled order sales excluded
        totalSales: Number(sales[0].totalSales),

        lowStockProducts: Number(
          lowStock[0].lowStockProducts
        ),
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics",
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
  adminLogin,
  createAdmin,
  getDashboardStats,
};
