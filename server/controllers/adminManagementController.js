const db = require('../config/db');

const sendError = (res, error, message = 'Request failed.') => {
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

// STOCK
const getStock = async (req, res) => {
  try {
    const [products] = await db.execute(`
      SELECT p.id, p.name, p.image, p.stock_quantity, p.status,
             c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.name
    `);

    const [variants] = await db.execute(`
      SELECT id, product_id, weight, stock_quantity, status
      FROM product_variants
      ORDER BY product_id, weight
    `);

    const [movements] = await db.execute(`
      SELECT sm.*, p.name AS product_name, pv.weight
      FROM stock_movements sm
      LEFT JOIN products p ON p.id = sm.product_id
      LEFT JOIN product_variants pv ON pv.id = sm.variant_id
      ORDER BY sm.created_at DESC
      LIMIT 100
    `);

    res.json({ success: true, products, variants, movements });
  } catch (e) {
    sendError(
      res,
      e,
      'Unable to load stock information. Run the admin management SQL migration first.'
    );
  }
};

const adjustStock = async (req, res) => {
  const {
    productId,
    variantId = null,
    quantity,
    reason = 'Admin stock adjustment'
  } = req.body;

  const delta = Number(quantity);

  if (!Number.isInteger(Number(productId)) ||
      !Number.isInteger(delta) ||
      delta === 0) {
    return res.status(400).json({
      success: false,
      message: 'Select a product and enter a non-zero whole-number stock adjustment.'
    });
  }

  let conn;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    let previous;
    let next;

    if (variantId !== null && variantId !== '' && Number(variantId) > 0) {
      const [rows] = await conn.execute(
        `SELECT stock_quantity
         FROM product_variants
         WHERE id = ? AND product_id = ?
         FOR UPDATE`,
        [Number(variantId), Number(productId)]
      );

      if (!rows.length) {
        throw new Error('Selected variant was not found.');
      }

      previous = Number(rows[0].stock_quantity || 0);
      next = previous + delta;

      if (next < 0) {
        throw new Error('Stock cannot become negative.');
      }

      await conn.execute(
        'UPDATE product_variants SET stock_quantity = ? WHERE id = ?',
        [next, Number(variantId)]
      );
    } else {
      const [rows] = await conn.execute(
        'SELECT stock_quantity FROM products WHERE id = ? FOR UPDATE',
        [Number(productId)]
      );

      if (!rows.length) {
        throw new Error('Product was not found.');
      }

      previous = Number(rows[0].stock_quantity || 0);
      next = previous + delta;

      if (next < 0) {
        throw new Error('Stock cannot become negative.');
      }

      await conn.execute(
        'UPDATE products SET stock_quantity = ? WHERE id = ?',
        [next, Number(productId)]
      );
    }

    await conn.execute(`
      INSERT INTO stock_movements
      (product_id, variant_id, change_quantity,
       previous_quantity, new_quantity, reason, admin_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      Number(productId),
      variantId ? Number(variantId) : null,
      delta,
      previous,
      next,
      String(reason).slice(0, 250),
      req.user.id
    ]);

    await conn.commit();

    res.json({
      success: true,
      message: 'Stock updated successfully.',
      previous,
      current: next
    });
  } catch (e) {
    if (conn) await conn.rollback();

    const clientError = /not found|cannot become negative/i.test(e.message);

    res.status(clientError ? 400 : 500).json({
      success: false,
      message: e.message || 'Unable to update stock.'
    });
  } finally {
    if (conn) conn.release();
  }
};

// Clear movement history only.
// Product and variant stock quantities remain unchanged.
const clearStockHistory = async (_req, res) => {
  try {
    await db.execute('DELETE FROM stock_movements');

    res.json({
      success: true,
      message: 'Stock movement history cleared. Stock quantities were not changed.'
    });
  } catch (e) {
    sendError(res, e, 'Unable to clear stock movement history.');
  }
};

// SUPPLIERS
const getSuppliers = async (_req, res) => {
  try {
    const [suppliers] = await db.execute(
      'SELECT * FROM suppliers ORDER BY created_at DESC'
    );

    res.json({ success: true, suppliers });
  } catch (e) {
    sendError(res, e, 'Unable to load suppliers.');
  }
};

const saveSupplier = async (req, res) => {
  const {
    name,
    contact_person = '',
    phone = '',
    email = '',
    address = '',
    notes = '',
    status = 'active'
  } = req.body;

  if (!String(name || '').trim()) {
    return res.status(400).json({
      success: false,
      message: 'Supplier name is required.'
    });
  }

  try {
    if (req.params.id) {
      await db.execute(`
        UPDATE suppliers
        SET name = ?, contact_person = ?, phone = ?, email = ?,
            address = ?, notes = ?, status = ?
        WHERE id = ?
      `, [
        name.trim(),
        contact_person,
        phone,
        email,
        address,
        notes,
        status === 'inactive' ? 'inactive' : 'active',
        req.params.id
      ]);

      return res.json({ success: true, message: 'Supplier updated.' });
    }

    const [result] = await db.execute(`
      INSERT INTO suppliers
      (name, contact_person, phone, email, address, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      name.trim(),
      contact_person,
      phone,
      email,
      address,
      notes,
      status === 'inactive' ? 'inactive' : 'active'
    ]);

    res.status(201).json({
      success: true,
      message: 'Supplier added.',
      id: result.insertId
    });
  } catch (e) {
    sendError(res, e, 'Unable to save supplier.');
  }
};

const deleteSupplier = async (req, res) => {
  try {
    await db.execute(
      'DELETE FROM suppliers WHERE id = ?',
      [req.params.id]
    );

    res.json({ success: true, message: 'Supplier deleted.' });
  } catch (e) {
    sendError(res, e, 'Unable to delete supplier.');
  }
};

// ORDERS
const getAdminOrders = async (req, res) => {
  try {
    const status = String(req.query.status || '');
    const params = [];
    let where = '';

    if (status && status !== 'all') {
      where = 'WHERE o.order_status = ?';
      params.push(status);
    }

    const [orders] = await db.execute(`
      SELECT o.*, u.first_name, u.last_name, u.email, u.phone
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      ${where}
      ORDER BY o.created_at DESC
      LIMIT 500
    `, params);

    const ids = orders.map(o => o.id);
    let items = [];

    if (ids.length) {
      const marks = ids.map(() => '?').join(',');

      [items] = await db.execute(`
        SELECT oi.*, p.name AS product_name, p.image AS product_image
        FROM order_items oi
        LEFT JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id IN (${marks})
        ORDER BY oi.id
      `, ids);
    }

    res.json({
      success: true,
      orders: orders.map(o => ({
        ...o,
        items: items.filter(i => Number(i.order_id) === Number(o.id))
      }))
    });
  } catch (e) {
    sendError(res, e, 'Unable to load admin orders.');
  }
};


const deleteCancelledOrder = async (req, res) => {
  const orderId = Number(req.params.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  let conn;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    const [orders] = await conn.execute(
      `SELECT id, order_number, order_status
       FROM orders
       WHERE id = ?
       FOR UPDATE`,
      [orderId]
    );

    if (!orders.length) {
      await conn.rollback();

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      String(orders[0].order_status).toLowerCase() !==
      "cancelled"
    ) {
      await conn.rollback();

      return res.status(400).json({
        success: false,
        message: "Only cancelled orders can be deleted.",
      });
    }

    // Delete associated payment status history
    await conn.execute(
      `DELETE FROM payment_status_history
       WHERE order_id = ?`,
      [orderId]
    );

    // Delete order items
    await conn.execute(
      `DELETE FROM order_items
       WHERE order_id = ?`,
      [orderId]
    );

    // Delete the cancelled order itself
    await conn.execute(
      `DELETE FROM orders
       WHERE id = ?`,
      [orderId]
    );

    await conn.commit();

    return res.json({
      success: true,
      message:
        "Cancelled order deleted. Stock quantity was not changed.",
    });
  } catch (error) {
    if (conn) {
      await conn.rollback();
    }

    console.error("Delete Cancelled Order Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Unable to delete cancelled order.",
    });
  } finally {
    if (conn) {
      conn.release();
    }
  }
};


const updateAdminOrder = async (req, res) => {
  const allowed = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const status = String(
    req.body.order_status || ""
  ).toLowerCase();

  if (!allowed.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status.",
    });
  }

  let conn;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    const [orders] = await conn.execute(
      `SELECT
         id,
         order_number,
         order_status,
         stock_returned
       FROM orders
       WHERE id = ?
       FOR UPDATE`,
      [req.params.id]
    );

    if (!orders.length) {
      throw new Error("Order not found.");
    }

    const order = orders[0];

    // Do not reopen cancelled orders
    if (
      order.order_status === "cancelled" &&
      status !== "cancelled"
    ) {
      throw new Error(
        "Cancelled orders cannot be reopened."
      );
    }

    // Restock only when cancellation happens
    // AND stock has not already been returned
    if (
      status === "cancelled" &&
      order.order_status !== "cancelled" &&
      Number(order.stock_returned) !== 1
    ) {
      const [items] = await conn.execute(
        `SELECT product_id, variant_id, quantity
         FROM order_items
         WHERE order_id = ?`,
        [order.id]
      );

      for (const item of items) {
        const qty = Number(item.quantity || 0);

        if (qty <= 0) continue;

        if (item.variant_id) {
          const [variants] = await conn.execute(
            `SELECT stock_quantity
             FROM product_variants
             WHERE id = ?
             FOR UPDATE`,
            [item.variant_id]
          );

          if (variants.length) {
            const before = Number(
              variants[0].stock_quantity || 0
            );

            const after = before + qty;

            await conn.execute(
              `UPDATE product_variants
               SET stock_quantity = ?
               WHERE id = ?`,
              [after, item.variant_id]
            );

            await conn.execute(
              `INSERT INTO stock_movements
               (
                 product_id,
                 variant_id,
                 change_quantity,
                 previous_quantity,
                 new_quantity,
                 reason,
                 admin_id
               )
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                item.product_id,
                item.variant_id,
                qty,
                before,
                after,
                `Admin cancelled order ${order.order_number}`,
                req.user.id,
              ]
            );
          }
        } else {
          const [products] = await conn.execute(
            `SELECT stock_quantity
             FROM products
             WHERE id = ?
             FOR UPDATE`,
            [item.product_id]
          );

          if (products.length) {
            const before = Number(
              products[0].stock_quantity || 0
            );

            const after = before + qty;

            await conn.execute(
              `UPDATE products
               SET stock_quantity = ?
               WHERE id = ?`,
              [after, item.product_id]
            );

            await conn.execute(
              `INSERT INTO stock_movements
               (
                 product_id,
                 variant_id,
                 change_quantity,
                 previous_quantity,
                 new_quantity,
                 reason,
                 admin_id
               )
               VALUES (?, NULL, ?, ?, ?, ?, ?)`,
              [
                item.product_id,
                qty,
                before,
                after,
                `Admin cancelled order ${order.order_number}`,
                req.user.id,
              ]
            );
          }
        }
      }

      // Mark stock returned
      await conn.execute(
        `UPDATE orders
         SET stock_returned = 1
         WHERE id = ?`,
        [order.id]
      );
    }

    await conn.execute(
      `UPDATE orders
       SET order_status = ?
       WHERE id = ?`,
      [status, req.params.id]
    );

    await conn.commit();

    return res.json({
      success: true,
      message: "Order status updated.",
    });
  } catch (e) {
    if (conn) {
      await conn.rollback();
    }

    const bad = /not found|cannot be reopened/i.test(
      e.message
    );

    return res.status(bad ? 400 : 500).json({
      success: false,
      message: e.message || "Unable to update order status.",
    });
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

// CUSTOMERS
const getCustomers = async (_req, res) => {
  try {
    const [customers] = await db.execute(`
      SELECT
        u.id,
        u.first_name,
        u.last_name,
        u.username,
        u.email,
        u.phone,
        u.created_at,
        COUNT(o.id) AS order_count,
        COALESCE(
          SUM(
            CASE
              WHEN o.order_status <> 'cancelled'
              THEN o.total
              ELSE 0
            END
          ), 0
        ) AS total_spent,
        COALESCE(cs.account_status, 'active') AS account_status,
        cs.updated_at AS status_updated_at
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      LEFT JOIN admin_customer_statuses cs ON cs.user_id = u.id
      GROUP BY u.id, cs.account_status, cs.updated_at
      ORDER BY u.created_at DESC
    `);

    res.json({ success: true, customers });
  } catch (e) {
    sendError(
      res,
      e,
      'Unable to load customers. Run the admin management SQL migration first.'
    );
  }
};

const getCustomerDetails = async (req, res) => {
  try {
    const [customers] = await db.execute(`
      SELECT id, first_name, last_name, username, email, phone, created_at
      FROM users
      WHERE id = ?
      LIMIT 1
    `, [req.params.id]);

    if (!customers.length) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found.'
      });
    }

    const [orders] = await db.execute(`
      SELECT
        id, order_number, total, payment_method,
        payment_status, order_status, created_at
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 100
    `, [req.params.id]);

    res.json({
      success: true,
      customer: customers[0],
      orders
    });
  } catch (e) {
    sendError(res, e, 'Unable to load customer details.');
  }
};

// Reject / Restore customer account status
const updateCustomerStatus = async (req, res) => {
  const customerId = Number(req.params.id);
  const accountStatus = String(req.body.account_status || "").toLowerCase();

  if (
    !Number.isInteger(customerId) ||
    customerId <= 0 ||
    !["active", "rejected"].includes(accountStatus)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid customer ID or status.",
    });
  }

  try {
    // Check customer exists
    const [customer] = await db.execute(
      "SELECT id FROM users WHERE id = ?",
      [customerId]
    );

    if (customer.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    // Insert status if it doesn't exist.
    // If already exists, update the current status.
    await db.execute(
      `
      INSERT INTO admin_customer_statuses
        (user_id, account_status)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE
        account_status = VALUES(account_status),
        updated_at = CURRENT_TIMESTAMP
      `,
      [customerId, accountStatus]
    );

    return res.json({
      success: true,
      message:
        accountStatus === "rejected"
          ? "Customer account rejected successfully."
          : "Customer account restored successfully.",
      account_status: accountStatus,
    });
  } catch (error) {
    console.error("Customer status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer status.",
      error: error.sqlMessage || error.message,
    });
  }
};

// =====================================================
// PAYMENTS
// =====================================================

// Get all order payment records
const getPayments = async (_req, res) => {
  try {
    const [payments] = await db.execute(`
      SELECT
        o.id AS order_id,
        o.order_number,
        o.total,
        o.payment_method,
        o.payment_status,
        o.order_status,
        o.created_at,
        u.first_name,
        u.last_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
      LIMIT 500
    `);

    res.json({
      success: true,
      payments,
    });
  } catch (e) {
    sendError(res, e, "Unable to load payments.");
  }
};


// Update order payment status
const updatePaymentStatus = async (req, res) => {
  const allowed = [
    "pending",
    "paid",
    "failed",
    "refunded",
  ];

  const status = String(
    req.body.payment_status || ""
  ).toLowerCase();

  if (!allowed.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment status.",
    });
  }

  let conn;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    // Get order and lock it
    const [rows] = await conn.execute(
      `
      SELECT id, payment_status, order_status
      FROM orders
      WHERE id = ?
      FOR UPDATE
      `,
      [req.params.id]
    );

    if (!rows.length) {
      throw new Error("Order not found.");
    }

    const order = rows[0];
    const previousStatus = order.payment_status;

    // Refund is allowed only after the order is cancelled
    if (
      status === "refunded" &&
      String(order.order_status).toLowerCase() !== "cancelled"
    ) {
      await conn.rollback();

      return res.status(400).json({
        success: false,
        message:
          "Please cancel the order first. Stock will be restored when the order is cancelled.",
      });
    }

    // No need to save duplicate status history
    if (previousStatus === status) {
      await conn.commit();

      return res.json({
        success: true,
        message: "Payment status is already " + status + ".",
      });
    }

    // Update payment status only
    // Stock is restored by updateAdminOrder when order is cancelled
    await conn.execute(
      `
      UPDATE orders
      SET payment_status = ?
      WHERE id = ?
      `,
      [status, req.params.id]
    );

    // Save payment status history
    await conn.execute(
      `
      INSERT INTO payment_status_history
      (
        order_id,
        previous_status,
        new_status,
        note,
        admin_id
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        req.params.id,
        previousStatus,
        status,
        String(req.body.note || "").slice(0, 250),
        req.user.id,
      ]
    );

    await conn.commit();

    return res.json({
      success: true,
      message: "Payment status updated successfully.",
    });

  } catch (e) {
    if (conn) {
      await conn.rollback();
    }

    console.error("Payment Status Update Error:", e);

    return res.status(
      /not found/i.test(e.message) ? 404 : 500
    ).json({
      success: false,
      message:
        e.message || "Unable to update payment status.",
    });

  } finally {
    if (conn) {
      conn.release();
    }
  }
};

// =====================================================
// CUSTOMER - GET ACTIVE PAYMENT METHODS
// =====================================================

const getActivePaymentMethods = async (_req, res) => {
  try {
    const [methods] = await db.execute(`
      SELECT method_key, display_name, enabled, instructions, sort_order
      FROM payment_method_settings
      WHERE enabled = 1
      ORDER BY sort_order ASC
    `);

    res.json({
      success: true,
      methods,
    });
  } catch (e) {
    sendError(
      res,
      e,
      "Unable to load available payment methods."
    );
  }
};

// =====================================================
// PAYMENT METHODS
// =====================================================

// Get payment methods from database
const getPaymentMethods = async (_req, res) => {
  try {
    const [methods] = await db.execute(`
      SELECT
        method_key,
        display_name,
        enabled,
        instructions,
        sort_order,
        updated_at
      FROM payment_method_settings
      ORDER BY sort_order ASC
    `);

    res.json({
      success: true,
      methods,
    });
  } catch (e) {
    sendError(
      res,
      e,
      "Unable to load payment methods. Run the payment methods SQL first."
    );
  }
};


// Add / Update payment method settings
const savePaymentMethod = async (req, res) => {
  const allowedMethods = [
    "cash_on_delivery",
    "online_payment",
    "bank_transfer",
  ];

  const key = String(
    req.params.key || ""
  ).trim();

  if (!allowedMethods.includes(key)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment method.",
    });
  }

  const displayName = String(
    req.body.display_name || ""
  ).trim();

  const instructions = String(
    req.body.instructions || ""
  ).trim();

  const enabled =
    req.body.enabled === true ||
    req.body.enabled === 1 ||
    req.body.enabled === "1";

  if (!displayName) {
    return res.status(400).json({
      success: false,
      message: "Payment method name is required.",
    });
  }

  try {
    await db.execute(
      `
      INSERT INTO payment_method_settings
      (
        method_key,
        display_name,
        enabled,
        instructions
      )
      VALUES (?, ?, ?, ?)

      ON DUPLICATE KEY UPDATE
        display_name = VALUES(display_name),
        enabled = VALUES(enabled),
        instructions = VALUES(instructions)
      `,
      [
        key,
        displayName,
        enabled ? 1 : 0,
        instructions,
      ]
    );

    res.json({
      success: true,
      message: "Payment method saved successfully.",
    });
  } catch (e) {
    sendError(
      res,
      e,
      "Unable to save payment method."
    );
  }
};


// REPORTS
const getReports = async (_req, res) => {
  try {
    const [[summary]] = await db.execute(`
      SELECT
        COUNT(*) AS order_count,
        COALESCE(
          SUM(
            CASE WHEN order_status <> 'cancelled'
            THEN total ELSE 0 END
          ), 0
        ) AS gross_sales,
        COALESCE(
          SUM(
            CASE WHEN payment_status = 'paid'
            THEN total ELSE 0 END
          ), 0
        ) AS paid_sales
      FROM orders
    `);

    const [monthly] = await db.execute(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        COUNT(*) AS orders_count,
        COALESCE(
          SUM(
            CASE WHEN order_status <> 'cancelled'
            THEN total ELSE 0 END
          ), 0
        ) AS sales
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    const [topProducts] = await db.execute(`
      SELECT
        p.name,
        SUM(oi.quantity) AS units_sold,
        SUM(oi.subtotal) AS revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN orders o
        ON o.id = oi.order_id
        AND o.order_status <> 'cancelled'
      GROUP BY p.id, p.name
      ORDER BY units_sold DESC
      LIMIT 10
    `);

    res.json({ success: true, summary, monthly, topProducts });
  } catch (e) {
    sendError(res, e, 'Unable to load reports.');
  }
};

// STORE SETTINGS
const getShopSettings = async (_req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT shop_name, shop_address, shop_contact,
             invoice_footer, updated_at
      FROM shop_settings
      WHERE id = 1
    `);

    res.json({
      success: true,
      settings: rows[0] || {
        shop_name: 'PEPER TASTE',
        shop_address: '',
        shop_contact: '',
        invoice_footer: ''
      }
    });
  } catch (e) {
    sendError(
      res,
      e,
      'Unable to load shop settings. Run the admin management SQL migration first.'
    );
  }
};

const saveShopSettings = async (req, res) => {
  const {
    shop_name = '',
    shop_address = '',
    shop_contact = '',
    invoice_footer = ''
  } = req.body;

  try {
    await db.execute(`
      INSERT INTO shop_settings
      (id, shop_name, shop_address, shop_contact, invoice_footer)
      VALUES (1, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        shop_name = VALUES(shop_name),
        shop_address = VALUES(shop_address),
        shop_contact = VALUES(shop_contact),
        invoice_footer = VALUES(invoice_footer)
    `, [
      String(shop_name).trim(),
      String(shop_address).trim(),
      String(shop_contact).trim(),
      String(invoice_footer).trim()
    ]);

    res.json({ success: true, message: 'Shop profile saved.' });
  } catch (e) {
    sendError(res, e, 'Unable to save shop settings.');
  }
};

module.exports = {
  getStock,
  adjustStock,
  clearStockHistory,
  getSuppliers,
  saveSupplier,
  deleteSupplier,
  getAdminOrders,
  updateAdminOrder,
  deleteCancelledOrder,
  getCustomers,
  getCustomerDetails,
  updateCustomerStatus,
  getPayments,
  savePaymentMethod,
  getPaymentMethods,
  getActivePaymentMethods,
  updatePaymentStatus,
  getReports,
  getShopSettings,
  saveShopSettings
};