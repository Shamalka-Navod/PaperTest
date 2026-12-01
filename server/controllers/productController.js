
const db = require("../config/db");
const fs = require("fs");
const path = require("path");

const ALLOWED_WEIGHTS = ["25g", "50g", "100g", "250g", "500g", "1kg"];

// -----------------------------------------------------
// HELPER: Parse and validate variants
// -----------------------------------------------------
const parseVariants = (rawVariants) => {
  if (rawVariants === undefined) return null;

  let variants = rawVariants;

  if (typeof variants === "string") {
    try {
      variants = JSON.parse(variants);
    } catch {
      throw new Error("Invalid variants JSON data.");
    }
  }

  if (!Array.isArray(variants)) {
    throw new Error("Variants must be an array.");
  }

  const usedWeights = new Set();
  const usedProductCodes = new Set();

  return variants.map((variant) => {
    const weight = String(variant.weight || "").trim();
    const product_code = String(
      variant.product_code || variant.product_number || ""
    ).trim().toUpperCase();

    if (!product_code) {
      throw new Error(`Existing Product Number is required for ${weight}.`);
    }

    if (!/^P\d{4,}$/.test(product_code)) {
      throw new Error(
        `Use your existing number format (example: P0040) for ${weight}.`
      );
    }

    if (usedProductCodes.has(product_code)) {
      throw new Error(`Duplicate Product Number: ${product_code}`);
    }

    usedProductCodes.add(product_code);

    if (!ALLOWED_WEIGHTS.includes(weight)) {
      throw new Error(`Invalid weight: ${weight}`);
    }

    if (usedWeights.has(weight)) {
      throw new Error(`Duplicate weight: ${weight}`);
    }

    usedWeights.add(weight);

    const price = Number(variant.price);

    const discountPrice =
      variant.discount_price === "" ||
      variant.discount_price === null ||
      variant.discount_price === undefined
        ? null
        : Number(variant.discount_price);

    const stock = Number(variant.stock_quantity ?? 0);
    const status = variant.status === "inactive" ? "inactive" : "active";

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Enter a valid normal price for ${weight}.`);
    }

    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= price)
    ) {
      throw new Error(
        `Discount price for ${weight} must be less than normal price.`
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error(`Invalid stock quantity for ${weight}.`);
    }

    return {
      product_code,
      weight,
      price,
      discount_price: discountPrice,
      stock_quantity: stock,
      status,
    };
  });
};

// -----------------------------------------------------
// HELPER: Add variants to a product
// -----------------------------------------------------
const attachVariants = async (products, publicOnly = false) => {
  if (!products.length) return products;

  const ids = products.map((product) => product.id);
  const placeholders = ids.map(() => "?").join(",");

  const statusCondition = publicOnly
    ? "AND status = 'active'"
    : "";

  const [variants] = await db.execute(
    `SELECT id, product_id, product_code, weight, price, discount_price,
            stock_quantity, status
     FROM product_variants
     WHERE product_id IN (${placeholders}) ${statusCondition}
     ORDER BY FIELD(weight, '25g', '50g', '100g', '250g', '500g', '1kg')`,
    ids
  );

  return products.map((product) => ({
    ...product,
    variants: variants.filter(
      (variant) => Number(variant.product_id) === Number(product.id)
    ),
  }));
};

// -----------------------------------------------------
// HELPER: Insert variants using a transaction connection
// -----------------------------------------------------
const insertVariants = async (connection, productId, variants) => {
  for (const variant of variants) {
    await connection.execute(
      `INSERT INTO product_variants
       (product_id, product_code, weight, price, discount_price, stock_quantity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        productId,
        variant.product_code,
        variant.weight,
        variant.price,
        variant.discount_price,
        variant.stock_quantity,
        variant.status,
      ]
    );
  }
};

// -----------------------------------------------------
// HELPER: Get legacy product values from first variant
// -----------------------------------------------------
const getLegacyValues = (variants, fallback = {}) => {
  const firstVariant =
    variants.find((variant) => variant.status === "active") ||
    variants[0];

  if (!firstVariant) {
    return {
      price: fallback.price,
      discount_price: fallback.discount_price ?? null,
      stock_quantity: fallback.stock_quantity ?? 0,
    };
  }

  return {
    price: firstVariant.price,
    discount_price: firstVariant.discount_price,
    stock_quantity: firstVariant.stock_quantity,
  };
};

// -----------------------------------------------------
// HELPER: Remove uploaded image
// -----------------------------------------------------
const removeProductImage = (image) => {
  if (!image || !image.startsWith("/uploads/products/")) return;

  const imagePath = path.join(
    __dirname,
    "..",
    image.replace(/^\/uploads\//, "uploads/")
  );

  if (fs.existsSync(imagePath)) {
    fs.unlink(imagePath, (error) => {
      if (error) {
        console.error("Product image cleanup error:", error);
      }
    });
  }
};

// =====================================================
// GET ALL PRODUCTS - ADMIN
// =====================================================
const getProducts = async (req, res) => {
  try {
    const [products] = await db.execute(`
      SELECT
        p.*,
        c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `);

    const productsWithVariants = await attachVariants(products);

    return res.status(200).json({
      success: true,
      totalProducts: products.length,
      products: productsWithVariants,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve products.",
    });
  }
};

// =====================================================
// GET SINGLE PRODUCT - ADMIN
// =====================================================
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [products] = await db.execute(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?
       LIMIT 1`,
      [id]
    );

    if (!products.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const [result] = await attachVariants(products);

    return res.status(200).json({
      success: true,
      product: result,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve product.",
    });
  }
};

// =====================================================
// GET ALL ACTIVE PRODUCTS - CUSTOMER
// =====================================================
const getPublicProducts = async (req, res) => {
  try {
    const [products] = await db.execute(`
      SELECT
        p.id,
        p.category_id,
        c.name AS category_name,
        p.name,
        p.description,
        p.price,
        p.discount_price,
        p.image,
        p.stock_quantity,
        p.status
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'active'
      ORDER BY p.id DESC
    `);

    const productsWithVariants = await attachVariants(products, true);

    return res.status(200).json({
      success: true,
      totalProducts: products.length,
      products: productsWithVariants,
    });
  } catch (error) {
    console.error("Get Public Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve products.",
    });
  }
};

// =====================================================
// GET SINGLE ACTIVE PRODUCT - CUSTOMER
// =====================================================
const getPublicProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [products] = await db.execute(
      `SELECT
        p.id,
        p.category_id,
        c.name AS category_name,
        p.name,
        p.description,
        p.price,
        p.discount_price,
        p.image,
        p.stock_quantity,
        p.status
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.status = 'active'
       LIMIT 1`,
      [id]
    );

    if (!products.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const [product] = await attachVariants(products, true);

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Public Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve product.",
    });
  }
};

// =====================================================
// ADD PRODUCT - ADMIN
// =====================================================
const addProduct = async (req, res) => {
  let connection;

  try {
    const {
      category_id,
      name,
      description,
      price,
      discount_price,
      stock_quantity,
      status,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product name is required.",
      });
    }

    const variants = parseVariants(req.body.variants);

    let normalPrice;
    let discountPrice;
    let stock;

    if (variants && variants.length > 0) {
      const legacy = getLegacyValues(variants);
      normalPrice = legacy.price;
      discountPrice = legacy.discount_price;
      stock = legacy.stock_quantity;
    } else {
      normalPrice = Number(price);

      discountPrice =
        discount_price === "" ||
        discount_price === undefined ||
        discount_price === null
          ? null
          : Number(discount_price);

      stock = Number(stock_quantity ?? 0);
    }

    if (!Number.isFinite(normalPrice) || normalPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid normal price.",
      });
    }

    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= normalPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount price must be less than normal price.",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock quantity.",
      });
    }

    let categoryId = null;

    if (
      category_id !== "" &&
      category_id !== undefined &&
      category_id !== null
    ) {
      categoryId = Number(category_id);

      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid category.",
        });
      }

      const [categories] = await db.execute(
        "SELECT id FROM categories WHERE id = ? LIMIT 1",
        [categoryId]
      );

      if (!categories.length) {
        return res.status(400).json({
          success: false,
          message: "Selected category does not exist.",
        });
      }
    }

    const image = req.file
      ? `/uploads/products/${req.file.filename}`
      : null;

    const cleanStatus = status === "inactive" ? "inactive" : "active";

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [result] = await connection.execute(
      `INSERT INTO products
       (category_id, name, description, price, discount_price,
        image, stock_quantity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        categoryId,
        name.trim(),
        description?.trim() || null,
        normalPrice,
        discountPrice,
        image,
        stock,
        cleanStatus,
      ]
    );

    const productId = result.insertId;

    if (variants && variants.length > 0) {
      await insertVariants(connection, productId, variants);
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      productId,
    });
  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Add Product Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create product.",
    });
  } finally {
    if (connection) connection.release();
  }
};

// =====================================================
// UPDATE PRODUCT - ADMIN
// =====================================================
const updateProduct = async (req, res) => {
  let connection;

  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [existingProducts] = await db.execute(
      "SELECT * FROM products WHERE id = ? LIMIT 1",
      [id]
    );

    if (!existingProducts.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const current = existingProducts[0];

    const name =
      req.body.name !== undefined
        ? req.body.name.trim()
        : current.name;

    const description =
      req.body.description !== undefined
        ? req.body.description.trim() || null
        : current.description;

    const variants = parseVariants(req.body.variants);

    let normalPrice;
    let discountPrice;
    let stock;

    if (variants && variants.length > 0) {
      const legacy = getLegacyValues(variants);
      normalPrice = legacy.price;
      discountPrice = legacy.discount_price;
      stock = legacy.stock_quantity;
    } else {
      normalPrice =
        req.body.price !== undefined
          ? Number(req.body.price)
          : Number(current.price);

      discountPrice =
        req.body.discount_price === ""
          ? null
          : req.body.discount_price !== undefined
            ? Number(req.body.discount_price)
            : current.discount_price === null
              ? null
              : Number(current.discount_price);

      stock =
        req.body.stock_quantity !== undefined
          ? Number(req.body.stock_quantity)
          : Number(current.stock_quantity);
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Product name is required.",
      });
    }

    if (!Number.isFinite(normalPrice) || normalPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid normal price.",
      });
    }

    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice <= 0 ||
        discountPrice >= normalPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount price must be less than normal price.",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock quantity.",
      });
    }

    let categoryId = current.category_id;

    if (req.body.category_id !== undefined) {
      categoryId =
        req.body.category_id === ""
          ? null
          : Number(req.body.category_id);

      if (
        categoryId !== null &&
        (!Number.isInteger(categoryId) || categoryId <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid category.",
        });
      }

      if (categoryId !== null) {
        const [categories] = await db.execute(
          "SELECT id FROM categories WHERE id = ? LIMIT 1",
          [categoryId]
        );

        if (!categories.length) {
          return res.status(400).json({
            success: false,
            message: "Selected category does not exist.",
          });
        }
      }
    }

    const image = req.file
      ? `/uploads/products/${req.file.filename}`
      : current.image;

    const productStatus = ["active", "inactive"].includes(req.body.status)
      ? req.body.status
      : current.status;

    connection = await db.getConnection();
    await connection.beginTransaction();

    await connection.execute(
      `UPDATE products
       SET category_id = ?,
           name = ?,
           description = ?,
           price = ?,
           discount_price = ?,
           image = ?,
           stock_quantity = ?,
           status = ?
       WHERE id = ?`,
      [
        categoryId,
        name,
        description,
        normalPrice,
        discountPrice,
        image,
        stock,
        productStatus,
        id,
      ]
    );

    // Replace variants only when the request includes variants.
    // If variants is omitted, existing variants are preserved.
    if (variants !== null) {
      await connection.execute(
        "DELETE FROM product_variants WHERE product_id = ?",
        [id]
      );

      if (variants.length > 0) {
        await insertVariants(connection, id, variants);
      }
    }

    await connection.commit();

    if (req.file && current.image && current.image !== image) {
      removeProductImage(current.image);
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
    });
  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Update Product Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update product.",
    });
  } finally {
    if (connection) connection.release();
  }
};

// =====================================================
// DELETE PRODUCT - ADMIN
// =====================================================
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [products] = await db.execute(
      "SELECT * FROM products WHERE id = ? LIMIT 1",
      [id]
    );

    if (!products.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await db.execute(
      "DELETE FROM products WHERE id = ?",
      [id]
    );

    // Related variants are deleted by ON DELETE CASCADE.
    removeProductImage(products[0].image);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete product.",
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================
module.exports = {
  getProducts,
  getProductById,
  getPublicProducts,
  getPublicProductById,
  addProduct,
  updateProduct,
  deleteProduct,
};
