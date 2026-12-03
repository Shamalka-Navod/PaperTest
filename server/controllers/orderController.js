
const db = require("../config/db");
const crypto = require("crypto");

// =====================================================
// CREATE NEW ORDER
// =====================================================

const createOrder = async (req, res) => {
  let connection;

  try {
    const userId = req.user.id;
    const { customer, items, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!customer?.address || !customer?.city) {
      return res.status(400).json({
        success: false,
        message: "Delivery address and city are required.",
      });
    }

    const allowedPaymentMethods = [
      "cash_on_delivery",
      "online_payment",
      "bank_transfer",
    ];

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    for (const item of items) {
      if (
        !Number.isInteger(Number(item.product_id)) ||
        Number(item.product_id) <= 0 ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Validate active payment method
    const [activeMethods] = await connection.execute(
      `SELECT method_key
       FROM payment_method_settings
       WHERE method_key = ? AND enabled = 1
       LIMIT 1`,
      [paymentMethod]
    );

    if (activeMethods.length === 0) {
      throw new Error(
        "This payment method is currently unavailable. Please select another method."
      );
    }

    let subtotal = 0;
    const verifiedItems = [];

    // Verify products and lock stock rows
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      let unitPrice;
      let availableStock;
      let weight = null;
      let variantId = null;

      if (item.variant_id !== null && item.variant_id !== undefined) {
        variantId = Number(item.variant_id);

        if (!Number.isInteger(variantId) || variantId <= 0) {
          throw new Error("Invalid product variant.");
        }

        const [variants] = await connection.execute(
          `SELECT id, product_id, weight, price,
                  discount_price, stock_quantity, status
           FROM product_variants
           WHERE id = ? AND product_id = ?
           FOR UPDATE`,
          [variantId, productId]
        );

        if (variants.length === 0) {
          throw new Error("Selected product weight was not found.");
        }

        const variant = variants[0];

        if (variant.status !== "active") {
          throw new Error(
            `${variant.weight} variant is no longer available.`
          );
        }

        availableStock = Number(variant.stock_quantity || 0);
        weight = variant.weight;

        unitPrice =
          variant.discount_price !== null &&
          Number(variant.discount_price) > 0
            ? Number(variant.discount_price)
            : Number(variant.price);
      } else {
        const [products] = await connection.execute(
          `SELECT id, name, price, discount_price,
                  stock_quantity, status
           FROM products
           WHERE id = ?
           FOR UPDATE`,
          [productId]
        );

        if (products.length === 0) {
          throw new Error("Product not found.");
        }

        const product = products[0];

        if (product.status !== "active") {
          throw new Error(`${product.name} is not available.`);
        }

        availableStock = Number(product.stock_quantity || 0);

        unitPrice =
          product.discount_price !== null &&
          Number(product.discount_price) > 0
            ? Number(product.discount_price)
            : Number(product.price);
      }

      if (availableStock < quantity) {
        throw new Error(
          `Insufficient stock. Available stock: ${availableStock}.`
        );
      }

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new Error("Invalid product price.");
      }

      const itemSubtotal = Number(
        (unitPrice * quantity).toFixed(2)
      );

      subtotal = Number(
        (subtotal + itemSubtotal).toFixed(2)
      );

      verifiedItems.push({
        productId,
        variantId,
        weight,
        quantity,
        unitPrice,
        itemSubtotal,
        previousStock: availableStock,
      });
    }

    // Delivery fee
    const deliveryFee = subtotal >= 5000 ? 0 : 350;

    const total = Number(
      (subtotal + deliveryFee).toFixed(2)
    );

    // Create order
    const orderNumber =
      `PT-${Date.now()}-${crypto.randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

    const shippingAddress = String(customer.address).trim();
    const shippingCity = String(customer.city).trim();

    const postalCode = customer.postalCode
      ? String(customer.postalCode).trim()
      : null;

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id,
        order_number,
        subtotal,
        delivery_fee,
        total,
        payment_method,
        payment_status,
        order_status,
        shipping_address,
        shipping_city,
        shipping_postal_code
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?)`,
      [
        userId,
        orderNumber,
        subtotal,
        deliveryFee,
        total,
        paymentMethod,
        shippingAddress,
        shippingCity,
        postalCode,
      ]
    );

    const orderId = orderResult.insertId;

    // Insert order items and reduce stock
    for (const item of verifiedItems) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          product_id,
          variant_id,
          weight,
          quantity,
          unit_price,
          subtotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.variantId,
          item.weight,
          item.quantity,
          item.unitPrice,
          item.itemSubtotal,
        ]
      );

      if (item.variantId !== null) {
        const [updateResult] = await connection.execute(
          `UPDATE product_variants
           SET stock_quantity = stock_quantity - ?
           WHERE id = ?
             AND product_id = ?
             AND stock_quantity >= ?`,
          [
            item.quantity,
            item.variantId,
            item.productId,
            item.quantity,
          ]
        );

        if (updateResult.affectedRows !== 1) {
          throw new Error("Unable to update variant stock.");
        }
      } else {
        const [updateResult] = await connection.execute(
          `UPDATE products
           SET stock_quantity = stock_quantity - ?
           WHERE id = ?
             AND stock_quantity >= ?`,
          [
            item.quantity,
            item.productId,
            item.quantity,
          ]
        );

        if (updateResult.affectedRows !== 1) {
          throw new Error("Unable to update product stock.");
        }
      }

      // Record stock movement
      await connection.execute(
        `INSERT INTO stock_movements
          (product_id, variant_id, change_quantity,
           previous_quantity, new_quantity, reason, admin_id)
         VALUES (?, ?, ?, ?, ?, ?, NULL)`,
        [
          item.productId,
          item.variantId,
          -item.quantity,
          item.previousStock,
          item.previousStock - item.quantity,
          `Order ${orderNumber}`,
        ]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: {
        id: orderId,
        order_number: orderNumber,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        payment_method: paymentMethod,
        payment_status: "pending",
        order_status: "pending",
        items: verifiedItems,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create Order Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// GET LOGGED-IN CUSTOMER ORDERS
// =====================================================

const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const [orders] = await db.execute(
      `SELECT
        id, order_number, subtotal, delivery_fee, total,
        payment_method, payment_status, order_status,
        shipping_address, shipping_city,
        shipping_postal_code, created_at
       FROM orders
       WHERE user_id = ?
       AND NOT EXISTS (
         SELECT 1
         FROM customer_hidden_orders cho
         WHERE cho.user_id = orders.user_id
         AND cho.order_id = orders.id
       )
       ORDER BY created_at DESC`,
      [userId]
    );

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No orders found.",
        totalOrders: 0,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => "?").join(",");

    const [items] = await db.execute(
      `SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.variant_id,
        oi.weight,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        p.name AS product_name,
        p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id IN (${placeholders})
       ORDER BY oi.id ASC`,
      orderIds
    );

    const formattedOrders = orders.map((order) => ({
      ...order,
      items: items.filter(
        (item) => item.order_id === order.id
      ),
    }));

    return res.status(200).json({
      success: true,
      message: "Customer orders retrieved successfully.",
      totalOrders: formattedOrders.length,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Get Customer Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

// =====================================================
// GET SINGLE ORDER DETAILS
// =====================================================

const getOrderById = async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;

    if (!/^\d+$/.test(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const [orders] = await db.execute(
      `SELECT
        id, order_number, subtotal, delivery_fee, total,
        payment_method, payment_status, order_status,
        shipping_address, shipping_city,
        shipping_postal_code, created_at, updated_at
       FROM orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const [items] = await db.execute(
      `SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.variant_id,
        oi.weight,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        p.name AS product_name,
        p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?
       ORDER BY oi.id ASC`,
      [orderId]
    );

    return res.status(200).json({
      success: true,
      message: "Order details retrieved successfully.",
      order: {
        ...orders[0],
        items,
      },
    });
  } catch (error) {
    console.error("Get Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};

// =====================================================
// CUSTOMER CANCEL ORDER
// Restores stock inside the same transaction.
// =====================================================

const cancelMyOrder = async (req, res) => {
  const orderId = Number(req.params.id);
  const userId = Number(req.user.id);

  let connection;

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // Lock order row
    const [orders] = await connection.execute(
      `SELECT id, order_number, order_status, stock_returned
       FROM orders
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [orderId, userId]
    );

    if (!orders.length) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orders[0];

    if (String(order.order_status).toLowerCase() !== "pending") {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message:
          "Only pending orders can be cancelled. Please contact the shop for other orders.",
      });
    }

    // Restore stock only once
    if (Number(order.stock_returned) !== 1) {
      const [items] = await connection.execute(
        `SELECT product_id, variant_id, quantity
         FROM order_items
         WHERE order_id = ?`,
        [orderId]
      );

      for (const item of items) {
        const quantity = Number(item.quantity || 0);

        if (quantity <= 0) continue;

        if (item.variant_id) {
          const [variants] = await connection.execute(
            `SELECT stock_quantity
             FROM product_variants
             WHERE id = ?
             FOR UPDATE`,
            [item.variant_id]
          );

          if (!variants.length) {
            throw new Error("Product variant not found.");
          }

          const previous = Number(
            variants[0].stock_quantity || 0
          );

          const next = previous + quantity;

          await connection.execute(
            `UPDATE product_variants
             SET stock_quantity = ?
             WHERE id = ?`,
            [next, item.variant_id]
          );

          await connection.execute(
            `INSERT INTO stock_movements
              (product_id, variant_id, change_quantity,
               previous_quantity, new_quantity, reason, admin_id)
             VALUES (?, ?, ?, ?, ?, ?, NULL)`,
            [
              item.product_id,
              item.variant_id,
              quantity,
              previous,
              next,
              `Customer cancelled order ${order.order_number}`,
            ]
          );
        } else {
          const [products] = await connection.execute(
            `SELECT stock_quantity
             FROM products
             WHERE id = ?
             FOR UPDATE`,
            [item.product_id]
          );

          if (!products.length) {
            throw new Error("Product not found.");
          }

          const previous = Number(
            products[0].stock_quantity || 0
          );

          const next = previous + quantity;

          await connection.execute(
            `UPDATE products
             SET stock_quantity = ?
             WHERE id = ?`,
            [next, item.product_id]
          );

          await connection.execute(
            `INSERT INTO stock_movements
              (product_id, variant_id, change_quantity,
               previous_quantity, new_quantity, reason, admin_id)
             VALUES (?, NULL, ?, ?, ?, ?, NULL)`,
            [
              item.product_id,
              quantity,
              previous,
              next,
              `Customer cancelled order ${order.order_number}`,
            ]
          );
        }
      }
    }

    // Mark cancelled and stock returned
    await connection.execute(
      `UPDATE orders
       SET order_status = 'cancelled',
           stock_returned = 1
       WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: "Order cancelled. Stock has been returned to inventory.",
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Customer Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to cancel order.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// HIDE ORDER FROM CUSTOMER ORDER HISTORY
// Keeps original order, payment and stock records.
// =====================================================

const hideMyOrder = async (req, res) => {
  const orderId = Number(req.params.id);
  const userId = Number(req.user.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    const [orders] = await db.execute(
      `SELECT id, order_status
       FROM orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, userId]
    );

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const status = String(
      orders[0].order_status || ""
    ).toLowerCase();

    if (!["cancelled", "delivered"].includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "You can remove an order from this list only after it is cancelled or delivered.",
      });
    }

    await db.execute(
      `INSERT IGNORE INTO customer_hidden_orders
       (user_id, order_id)
       VALUES (?, ?)`,
      [userId, orderId]
    );

    return res.json({
      success: true,
      message:
        "Order removed from your order history. The store record has been kept.",
    });
  } catch (error) {
    console.error("Hide Customer Order Error:", error);

    return res.status(500).json({
      success: false,
      message:
        "Unable to remove order from your history. Please run the customer order actions SQL.",
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  hideMyOrder,
};
