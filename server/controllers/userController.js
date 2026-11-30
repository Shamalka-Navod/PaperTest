
const db = require("../config/db");

// =====================================================
// GET CUSTOMER PROFILE
// =====================================================

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await db.execute(
      `SELECT
        id,
        first_name,
        last_name,
        username,
        email,
        phone,
        address,
        city,
        postal_code,
        profile_image
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const user = users[0];

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        username: user.username,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postalCode: user.postal_code || "",
        profileImage: user.profile_image,
      },
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load profile.",
    });
  }
};

// =====================================================
// UPDATE CUSTOMER PROFILE
// =====================================================

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      firstName,
      lastName,
      phone,
      address,
      city,
      postalCode,
    } = req.body;

    // Validation
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !phone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "First name, last name and phone are required.",
      });
    }

    const cleanPhone = phone.trim();

    if (!/^0\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number must contain 10 digits and start with 0.",
      });
    }

    // Update database
    const [result] = await db.execute(
      `UPDATE users
       SET
         first_name = ?,
         last_name = ?,
         phone = ?,
         address = ?,
         city = ?,
         postal_code = ?
       WHERE id = ?`,
      [
        firstName.trim(),
        lastName.trim(),
        cleanPhone,
        address?.trim() || null,
        city?.trim() || null,
        postalCode?.trim() || null,
        userId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Get updated profile
    const [users] = await db.execute(
      `SELECT
        id,
        first_name,
        last_name,
        username,
        email,
        phone,
        address,
        city,
        postal_code,
        profile_image
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );

    const user = users[0];

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        username: user.username,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postalCode: user.postal_code || "",
        profileImage: user.profile_image,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
