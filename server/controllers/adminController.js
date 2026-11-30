const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// =====================================================
// ADMIN LOGIN
// =====================================================

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find admin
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

    // Check password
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

    // Create JWT token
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

    // Send response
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

    // Check existing admin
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

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert admin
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
      "SELECT COUNT(*) AS totalProducts FROM products WHERE status = 'active'"
    );

    // Total Categories
    const [categories] = await db.execute(
      "SELECT COUNT(*) AS totalCategories FROM categories WHERE status = 'active'"
    );

    // Total Customers
    const [customers] = await db.execute(
      "SELECT COUNT(*) AS totalCustomers FROM users"
    );

    // Total Orders
    const [orders] = await db.execute(
      "SELECT COUNT(*) AS totalOrders FROM orders"
    );

    // Pending Orders
    const [pendingOrders] = await db.execute(
      "SELECT COUNT(*) AS pendingOrders FROM orders WHERE order_status = 'pending'"
    );

    // Total Sales
    const [sales] = await db.execute(
      `SELECT COALESCE(SUM(total), 0) AS totalSales
       FROM orders
       WHERE order_status != 'cancelled'`
    );

    // Low Stock Products
    const [lowStock] = await db.execute(
      `SELECT COUNT(*) AS lowStockProducts
       FROM products p
       WHERE p.status = 'active'
       AND (
         (NOT EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id)
          AND p.stock_quantity <= 5)
         OR EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.status = 'active' AND pv.stock_quantity <= 5)
       )`
    );

    res.status(200).json({
      success: true,
      stats: {
        totalProducts: products[0].totalProducts,
        totalCategories: categories[0].totalCategories,
        totalCustomers: customers[0].totalCustomers,
        totalOrders: orders[0].totalOrders,
        pendingOrders: pendingOrders[0].pendingOrders,
        totalSales: Number(sales[0].totalSales),
        lowStockProducts: lowStock[0].lowStockProducts,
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

module.exports = {
  adminLogin,
  createAdmin,
  getDashboardStats,
};