const db = require('../config/db');

const sendError = (res, error, message = 'Request failed.') => {
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

// STOCK: current product/variant stock and movement history
const getStock = async (req, res) => {
  try {
    const [products] = await db.execute(`
      SELECT p.id, p.name, p.image, p.stock_quantity, p.status,
             c.name AS category_name
      FROM products p LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.name`);
    const [variants] = await db.execute(`
      SELECT id, product_id, weight, stock_quantity, status
      FROM product_variants ORDER BY product_id, weight`);
    const [movements] = await db.execute(`
      SELECT sm.*, p.name AS product_name, pv.weight
      FROM stock_movements sm
      LEFT JOIN products p ON p.id = sm.product_id
      LEFT JOIN product_variants pv ON pv.id = sm.variant_id
      ORDER BY sm.created_at DESC LIMIT 100`);
    res.json({ success: true, products, variants, movements });
  } catch (e) { sendError(res, e, 'Unable to load stock information. Run the admin management SQL migration first.'); }
};

const adjustStock = async (req, res) => {
  const { productId, variantId = null, quantity, reason = 'Admin stock adjustment' } = req.body;
  const delta = Number(quantity);
  if (!Number.isInteger(Number(productId)) || !Number.isInteger(delta) || delta === 0) {
    return res.status(400).json({ success: false, message: 'Select a product and enter a non-zero whole-number stock adjustment.' });
  }
  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    let previous;
    let next;
    if (variantId !== null && variantId !== '' && Number(variantId) > 0) {
      const [rows] = await conn.execute('SELECT stock_quantity FROM product_variants WHERE id=? AND product_id=? FOR UPDATE', [Number(variantId), Number(productId)]);
      if (!rows.length) throw new Error('Selected variant was not found.');
      previous = Number(rows[0].stock_quantity || 0); next = previous + delta;
      if (next < 0) throw new Error('Stock cannot become negative.');
      await conn.execute('UPDATE product_variants SET stock_quantity=? WHERE id=?', [next, Number(variantId)]);
    } else {
      const [rows] = await conn.execute('SELECT stock_quantity FROM products WHERE id=? FOR UPDATE', [Number(productId)]);
      if (!rows.length) throw new Error('Product was not found.');
      previous = Number(rows[0].stock_quantity || 0); next = previous + delta;
      if (next < 0) throw new Error('Stock cannot become negative.');
      await conn.execute('UPDATE products SET stock_quantity=? WHERE id=?', [next, Number(productId)]);
    }
    await conn.execute(`INSERT INTO stock_movements (product_id, variant_id, change_quantity, previous_quantity, new_quantity, reason, admin_id) VALUES (?, ?, ?, ?, ?, ?, ?)`, [Number(productId), variantId ? Number(variantId) : null, delta, previous, next, String(reason).slice(0,250), req.user.id]);
    await conn.commit();
    res.json({ success: true, message: 'Stock updated successfully.', previous, current: next });
  } catch (e) {
    if (conn) await conn.rollback();
    const clientError = /not found|cannot become negative/i.test(e.message);
    res.status(clientError ? 400 : 500).json({ success: false, message: e.message || 'Unable to update stock.' });
  } finally { if (conn) conn.release(); }
};

// SUPPLIERS
const getSuppliers = async (_req, res) => {
  try { const [suppliers] = await db.execute('SELECT * FROM suppliers ORDER BY created_at DESC'); res.json({ success: true, suppliers }); }
  catch (e) { sendError(res, e, 'Unable to load suppliers.'); }
};
const saveSupplier = async (req, res) => {
  const { name, contact_person = '', phone = '', email = '', address = '', notes = '', status = 'active' } = req.body;
  if (!String(name || '').trim()) return res.status(400).json({ success: false, message: 'Supplier name is required.' });
  try {
    if (req.params.id) {
      await db.execute('UPDATE suppliers SET name=?, contact_person=?, phone=?, email=?, address=?, notes=?, status=? WHERE id=?', [name.trim(), contact_person, phone, email, address, notes, status === 'inactive' ? 'inactive' : 'active', req.params.id]);
      return res.json({ success: true, message: 'Supplier updated.' });
    }
    const [result] = await db.execute('INSERT INTO suppliers (name, contact_person, phone, email, address, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [name.trim(), contact_person, phone, email, address, notes, status === 'inactive' ? 'inactive' : 'active']);
    res.status(201).json({ success: true, message: 'Supplier added.', id: result.insertId });
  } catch (e) { sendError(res, e, 'Unable to save supplier.'); }
};
const deleteSupplier = async (req, res) => {
  try { await db.execute('DELETE FROM suppliers WHERE id=?', [req.params.id]); res.json({ success: true, message: 'Supplier deleted.' }); }
  catch (e) { sendError(res, e, 'Unable to delete supplier.'); }
};

// ORDERS / CUSTOMERS
const getAdminOrders = async (req, res) => {
  try {
    const status = String(req.query.status || '');
    const params = [];
    let where = '';
    if (status && status !== 'all') { where = 'WHERE o.order_status=?'; params.push(status); }
    const [orders] = await db.execute(`SELECT o.*, u.first_name, u.last_name, u.email, u.phone FROM orders o LEFT JOIN users u ON u.id=o.user_id ${where} ORDER BY o.created_at DESC LIMIT 500`, params);
    const ids = orders.map(o => o.id);
    let items = [];
    if (ids.length) {
      const marks = ids.map(() => '?').join(',');
      [items] = await db.execute(`SELECT oi.*, p.name AS product_name, p.image AS product_image FROM order_items oi LEFT JOIN products p ON p.id=oi.product_id WHERE oi.order_id IN (${marks}) ORDER BY oi.id`, ids);
    }
    res.json({ success: true, orders: orders.map(o => ({ ...o, items: items.filter(i => Number(i.order_id) === Number(o.id)) })) });
  } catch (e) { sendError(res, e, 'Unable to load admin orders.'); }
};
const updateAdminOrder = async (req, res) => {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const status = String(req.body.order_status || '').toLowerCase();
  if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid order status.' });
  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    const [orders] = await conn.execute('SELECT id, order_number, order_status FROM orders WHERE id=? FOR UPDATE', [req.params.id]);
    if (!orders.length) throw new Error('Order not found.');
    const order = orders[0];
    if (order.order_status === 'cancelled' && status !== 'cancelled') {
      throw new Error('Cancelled orders cannot be reopened. Please create a new order instead.');
    }
    if (status === 'cancelled' && order.order_status !== 'cancelled') {
      const [items] = await conn.execute('SELECT product_id, variant_id, quantity FROM order_items WHERE order_id=?', [order.id]);
      for (const item of items) {
        const qty = Number(item.quantity || 0);
        if (item.variant_id) {
          const [v] = await conn.execute('SELECT stock_quantity FROM product_variants WHERE id=? FOR UPDATE', [item.variant_id]);
          if (v.length) {
            const before = Number(v[0].stock_quantity || 0); const after = before + qty;
            await conn.execute('UPDATE product_variants SET stock_quantity=? WHERE id=?', [after, item.variant_id]);
            await conn.execute('INSERT INTO stock_movements (product_id, variant_id, change_quantity, previous_quantity, new_quantity, reason, admin_id) VALUES (?, ?, ?, ?, ?, ?, ?)', [item.product_id, item.variant_id, qty, before, after, `Restock cancelled order ${order.order_number}`, req.user.id]);
          }
        } else {
          const [p] = await conn.execute('SELECT stock_quantity FROM products WHERE id=? FOR UPDATE', [item.product_id]);
          if (p.length) {
            const before = Number(p[0].stock_quantity || 0); const after = before + qty;
            await conn.execute('UPDATE products SET stock_quantity=? WHERE id=?', [after, item.product_id]);
            await conn.execute('INSERT INTO stock_movements (product_id, variant_id, change_quantity, previous_quantity, new_quantity, reason, admin_id) VALUES (?, NULL, ?, ?, ?, ?, ?)', [item.product_id, qty, before, after, `Restock cancelled order ${order.order_number}`, req.user.id]);
          }
        }
      }
    }
    await conn.execute('UPDATE orders SET order_status=? WHERE id=?', [status, req.params.id]);
    await conn.commit();
    res.json({ success: true, message: 'Order status updated.' });
  } catch (e) {
    if (conn) await conn.rollback();
    const bad = /not found|cannot be reopened/i.test(e.message);
    res.status(bad ? 400 : 500).json({ success: false, message: e.message || 'Unable to update order status.' });
  } finally { if (conn) conn.release(); }
};

const getCustomers = async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const params = [];
    let where = '';
    if (search) {
      where = `WHERE u.first_name LIKE ? OR u.last_name LIKE ? OR u.username LIKE ? OR u.email LIKE ? OR u.phone LIKE ?`;
      const term = `%${search}%`;
      params.push(term, term, term, term, term);
    }
    const [customers] = await db.execute(`
      SELECT u.id, u.first_name, u.last_name, u.username, u.email, u.phone,
             u.created_at, MAX(COALESCE(u.account_status,'active')) AS account_status,
             COUNT(o.id) AS order_count,
             COALESCE(SUM(CASE WHEN o.order_status <> 'cancelled' THEN o.total ELSE 0 END),0) AS total_spent
      FROM users u LEFT JOIN orders o ON o.user_id=u.id
      ${where} GROUP BY u.id ORDER BY u.created_at DESC`, params);
    res.json({ success: true, customers });
  } catch (e) { sendError(res, e, 'Unable to load customers. Run database/customer_management.sql first.'); }
};

const updateCustomer = async (req, res) => {
  const id = Number(req.params.id);
  const { first_name, last_name, username, email, phone = '', account_status } = req.body;
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success:false, message:'Invalid customer ID.' });
  const clean = {
    first_name: String(first_name || '').trim(),
    last_name: String(last_name || '').trim(),
    username: String(username || '').trim(),
    email: String(email || '').trim().toLowerCase(),
    phone: String(phone || '').trim(),
  };
  if (!clean.first_name || !clean.last_name || !clean.username || !clean.email) {
    return res.status(400).json({ success:false, message:'First name, last name, username and email are required.' });
  }
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(clean.username)) return res.status(400).json({success:false,message:'Username must be 3-30 characters and contain only letters, numbers or underscore.'});
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) return res.status(400).json({success:false,message:'Enter a valid email address.'});
  const status = account_status === 'inactive' ? 'inactive' : 'active';
  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE (username=? OR email=?) AND id<>? LIMIT 1', [clean.username, clean.email, id]);
    if (existing.length) return res.status(409).json({success:false,message:'That username or email is already used by another account.'});
    const [result] = await db.execute('UPDATE users SET first_name=?, last_name=?, username=?, email=?, phone=?, account_status=? WHERE id=?', [clean.first_name,clean.last_name,clean.username,clean.email,clean.phone,status,id]);
    if (!result.affectedRows) return res.status(404).json({success:false,message:'Customer not found.'});
    res.json({success:true,message: status==='inactive'?'Customer account deactivated.':'Customer details updated.'});
  } catch (e) { sendError(res,e,'Unable to update customer. Run database/customer_management.sql first.'); }
};

// PAYMENT MONITORING: payment state is stored on orders; log every admin change.
const getPayments = async (_req, res) => {
  try {
    const [payments] = await db.execute(`SELECT o.id AS order_id, o.order_number, o.total, o.payment_method, o.payment_status, o.order_status, o.created_at, u.first_name, u.last_name FROM orders o LEFT JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC LIMIT 500`);
    res.json({ success: true, payments });
  } catch (e) { sendError(res, e, 'Unable to load payments.'); }
};
const updatePaymentStatus = async (req, res) => {
  const allowed = ['pending', 'paid', 'failed', 'refunded'];
  const status = String(req.body.payment_status || '').toLowerCase();
  if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid payment status.' });
  let conn;
  try {
    conn = await db.getConnection(); await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT id, payment_status FROM orders WHERE id=? FOR UPDATE', [req.params.id]);
    if (!rows.length) throw new Error('Order not found.');
    await conn.execute('UPDATE orders SET payment_status=? WHERE id=?', [status, req.params.id]);
    await conn.execute('INSERT INTO payment_status_history (order_id, previous_status, new_status, note, admin_id) VALUES (?, ?, ?, ?, ?)', [req.params.id, rows[0].payment_status, status, String(req.body.note || '').slice(0,250), req.user.id]);
    await conn.commit(); res.json({ success: true, message: 'Payment status updated.' });
  } catch (e) { if (conn) await conn.rollback(); res.status(/not found/.test(e.message) ? 404 : 500).json({ success: false, message: e.message || 'Unable to update payment.' }); }
  finally { if (conn) conn.release(); }
};

// REPORTS
const getReports = async (_req, res) => {
  try {
    const [[summary]] = await db.execute(`SELECT COUNT(*) AS order_count, COALESCE(SUM(CASE WHEN order_status <> 'cancelled' THEN total ELSE 0 END),0) AS gross_sales, COALESCE(SUM(CASE WHEN payment_status='paid' THEN total ELSE 0 END),0) AS paid_sales FROM orders`);
    const [monthly] = await db.execute(`SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, COUNT(*) AS orders_count, COALESCE(SUM(CASE WHEN order_status <> 'cancelled' THEN total ELSE 0 END),0) AS sales FROM orders WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) GROUP BY DATE_FORMAT(created_at,'%Y-%m') ORDER BY month`);
    const [topProducts] = await db.execute(`SELECT p.name, SUM(oi.quantity) AS units_sold, SUM(oi.subtotal) AS revenue FROM order_items oi JOIN products p ON p.id=oi.product_id JOIN orders o ON o.id=oi.order_id AND o.order_status <> 'cancelled' GROUP BY p.id,p.name ORDER BY units_sold DESC LIMIT 10`);
    res.json({ success: true, summary, monthly, topProducts });
  } catch (e) { sendError(res, e, 'Unable to load reports.'); }
};

// STORE PROFILE: adapted from the uploaded static HTML's Shop Name / Address / Contact fields.
const getShopSettings = async (_req, res) => {
  try {
    const [rows] = await db.execute('SELECT shop_name, shop_address, shop_contact, invoice_footer, updated_at FROM shop_settings WHERE id=1');
    res.json({ success: true, settings: rows[0] || { shop_name: 'PEPER TASTE', shop_address: '', shop_contact: '', invoice_footer: '' } });
  } catch (e) { sendError(res, e, 'Unable to load shop settings. Run the admin management SQL migration first.'); }
};
const saveShopSettings = async (req, res) => {
  const { shop_name = '', shop_address = '', shop_contact = '', invoice_footer = '' } = req.body;
  try {
    await db.execute(`INSERT INTO shop_settings (id, shop_name, shop_address, shop_contact, invoice_footer) VALUES (1, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE shop_name=VALUES(shop_name), shop_address=VALUES(shop_address), shop_contact=VALUES(shop_contact), invoice_footer=VALUES(invoice_footer)`, [String(shop_name).trim(), String(shop_address).trim(), String(shop_contact).trim(), String(invoice_footer).trim()]);
    res.json({ success: true, message: 'Shop profile saved.' });
  } catch (e) { sendError(res, e, 'Unable to save shop settings.'); }
};

module.exports = { getStock, adjustStock, getSuppliers, saveSupplier, deleteSupplier, getAdminOrders, updateAdminOrder, getCustomers, updateCustomer, getPayments, updatePaymentStatus, getReports, getShopSettings, saveShopSettings };
