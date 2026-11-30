
const db = require("../config/db");
const fs = require("fs");
const path = require("path");

// =====================================================
// GET ALL CATEGORIES
// =====================================================

const getCategories = async (req, res) => {
  try {
    const [categories] = await db.execute(
      `SELECT id, name, description, image, status,
              created_at, updated_at
       FROM categories
       ORDER BY id DESC`
    );

    return res.status(200).json({
      success: true,
      totalCategories: categories.length,
      categories,
    });

  } catch (error) {
    console.error("Get Categories Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve categories.",
    });
  }
};

// =====================================================
// ADD CATEGORY
// =====================================================


const addCategory = async (req, res) => {
  try {
    console.log("========== ADD CATEGORY ==========");
    console.log("Body:", req.body);
    console.log("Uploaded File:", req.file);

    const { name, description, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Category image is required.",
      });
    }

    const cleanName = name.trim();

    const [existing] = await db.execute(
      "SELECT id FROM categories WHERE name = ? LIMIT 1",
      [cleanName]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Category already exists.",
      });
    }

    const image = `/uploads/categories/${req.file.filename}`;

    const [result] = await db.execute(
      `INSERT INTO categories
       (name, description, image, status)
       VALUES (?, ?, ?, ?)`,
      [
        cleanName,
        description?.trim() || null,
        image,
        status === "inactive" ? "inactive" : "active",
      ]
    );

    console.log("Category Created:", result.insertId);
    console.log("Image Path:", image);
    console.log("==================================");

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category: {
        id: result.insertId,
        name: cleanName,
        description: description?.trim() || null,
        image,
        status: status === "inactive" ? "inactive" : "active",
      },
    });

  } catch (error) {
    console.error("Add Category Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create category.",
    });
  }
};


// =====================================================
// UPDATE CATEGORY
// =====================================================

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const [existing] = await db.execute(
      "SELECT * FROM categories WHERE id = ? LIMIT 1",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const current = existing[0];

    const cleanName = name?.trim() || current.name;

    const [duplicate] = await db.execute(
      "SELECT id FROM categories WHERE name = ? AND id != ? LIMIT 1",
      [cleanName, id]
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Another category already uses this name.",
      });
    }

    const image = req.file
      ? `/uploads/categories/${req.file.filename}`
      : current.image;

    const cleanDescription =
      description !== undefined
        ? description.trim()
        : current.description;

    const cleanStatus =
      ["active", "inactive"].includes(status)
        ? status
        : current.status;

    await db.execute(
      `UPDATE categories
       SET name = ?, description = ?, image = ?, status = ?
       WHERE id = ?`,
      [
        cleanName,
        cleanDescription || null,
        image,
        cleanStatus,
        id,
      ]
    );

    // Remove previous uploaded image after successful update
    if (req.file && current.image?.startsWith("/uploads/categories/")) {
      const oldPath = path.join(
        __dirname,
        "..",
        current.image.replace(/^\/uploads\//, "uploads/")
      );

      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, (error) => {
          if (error) console.error("Old image cleanup error:", error);
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
    });

  } catch (error) {
    console.error("Update Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update category.",
    });
  }
};

// =====================================================
// DELETE CATEGORY
// =====================================================

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const [categories] = await db.execute(
      "SELECT * FROM categories WHERE id = ? LIMIT 1",
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Prevent deletion if products are assigned
    const [products] = await db.execute(
      "SELECT id FROM products WHERE category_id = ? LIMIT 1",
      [id]
    );

    if (products.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete this category because products are assigned to it.",
      });
    }

    await db.execute(
      "DELETE FROM categories WHERE id = ?",
      [id]
    );

    const image = categories[0].image;

    if (image?.startsWith("/uploads/categories/")) {
      const imagePath = path.join(
        __dirname,
        "..",
        image.replace(/^\/uploads\//, "uploads/")
      );

      if (fs.existsSync(imagePath)) {
        fs.unlink(imagePath, (error) => {
          if (error) console.error("Image cleanup error:", error);
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete category.",
    });
  }
};

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
