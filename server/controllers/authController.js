const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// =====================================================
// UNIFIED LOGIN
// ADMIN + CUSTOMER
// =====================================================

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // =================================================
    // VALIDATION
    // =================================================

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // =================================================
    // 1. CHECK ADMIN TABLE
    // =================================================

    const [admins] = await db.execute(
      "SELECT * FROM admins WHERE username = ? LIMIT 1",
      [username.trim()]
    );

    if (admins.length > 0) {
      const admin = admins[0];

      const passwordMatch = await bcrypt.compare(
        password,
        admin.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // =================================================
      // CREATE ADMIN JWT
      // =================================================

      const token = jwt.sign(
        {
          id: admin.id,
          username: admin.username,
          role: "admin",
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d",
        }
      );

      return res.status(200).json({
        success: true,
        message: "Admin login successful",
        token,
        role: "admin",

        user: {
          id: admin.id,
          firstName: admin.first_name,
          lastName: admin.last_name,
          username: admin.username,
          email: admin.email,
          phone: admin.phone,
          profileImage: admin.profile_image,
        },
      });
    }

    // =================================================
    // 2. CHECK CUSTOMER / USERS TABLE
    // =================================================

    const [users] = await db.execute(
      "SELECT * FROM users WHERE username = ? LIMIT 1",
      [username.trim()]
    );

    if (users.length > 0) {
      const user = users[0];

      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
      }

      // Admin can suspend customer access without deleting order history.
      if (user.account_status === 'inactive') {
        return res.status(403).json({
          success: false,
          message: 'This customer account is deactivated. Please contact the store administrator.',
        });
      }

      // =================================================
      // CREATE CUSTOMER JWT
      // =================================================

      const token = jwt.sign(
        {
          id: user.id,
          username: user.username,
          role: "customer",
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1d",
        }
      );

      return res.status(200).json({
        success: true,
        message: "Customer login successful",
        token,
        role: "customer",

        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          username: user.username,
          email: user.email,
          phone: user.phone,
          address: user.address,
          city: user.city,
          postalCode: user.postal_code,
          profileImage: user.profile_image,
          accountStatus: user.account_status || 'active',
        },
      });
    }

    // =================================================
    // 3. USERNAME NOT FOUND
    // =================================================

    return res.status(401).json({
      success: false,
      message: "Invalid username or password",
    });

  } catch (error) {
    console.error("Unified Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// =====================================================
// CUSTOMER REGISTER
// =====================================================

const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      username,
      email,
      phone,
      password,
    } = req.body;

    // =================================================
    // VALIDATION
    // =================================================

    if (
      !firstName ||
      !lastName ||
      !username ||
      !email ||
      !phone ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // =================================================
    // USERNAME VALIDATION
    // =================================================

    const cleanUsername = username.trim();

    if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message:
          "Username must be 3-30 characters and contain only letters, numbers or underscore",
      });
    }

    // =================================================
    // EMAIL VALIDATION
    // =================================================

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // =================================================
    // PHONE VALIDATION
    // =================================================

    const cleanPhone = phone.trim();

    if (!/^0\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number must contain exactly 10 digits and start with 0",
      });
    }

    // =================================================
    // PASSWORD VALIDATION
    // =================================================

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters",
      });
    }

    if (!/[A-Za-z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least one letter",
      });
    }

    if (!/\d/.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least one number",
      });
    }

    // =================================================
    // CHECK USERNAME IN ADMINS TABLE
    // =================================================

    const [existingAdmin] = await db.execute(
      "SELECT id FROM admins WHERE username = ? LIMIT 1",
      [cleanUsername]
    );

    if (existingAdmin.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken",
      });
    }

    // =================================================
    // CHECK USERNAME IN USERS TABLE
    // =================================================

    const [existingUser] = await db.execute(
      "SELECT id FROM users WHERE username = ? LIMIT 1",
      [cleanUsername]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This username is already taken",
      });
    }

    // =================================================
    // CHECK CUSTOMER EMAIL
    // =================================================

    const [existingEmail] = await db.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [cleanEmail]
    );

    if (existingEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists",
      });
    }

    // =================================================
    // HASH PASSWORD
    // =================================================

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // =================================================
    // INSERT CUSTOMER
    // =================================================

    const [result] = await db.execute(
      `INSERT INTO users
      (
        first_name,
        last_name,
        username,
        email,
        phone,
        password
      )
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        firstName.trim(),
        lastName.trim(),
        cleanUsername,
        cleanEmail,
        cleanPhone,
        hashedPassword,
      ]
    );

    // =================================================
    // CREATE CUSTOMER JWT
    // =================================================

    const token = jwt.sign(
      {
        id: result.insertId,
        username: cleanUsername,
        role: "customer",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      token,
      role: "customer",

      user: {
        id: result.insertId,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: cleanUsername,
        email: cleanEmail,
        phone: cleanPhone,
        address: "",
        city: "",
        postalCode: "",
        profileImage: null,
      },
    });

  } catch (error) {
    console.error(
      "Customer Register Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  login,
  register,
};