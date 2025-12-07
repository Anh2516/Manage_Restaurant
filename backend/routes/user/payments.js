const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);

// User thanh toán
router.post('/', async (req, res) => {
  try {
    const { order_id, payment_method } = req.body;
    const customer_id = req.user.id;
    
    if (!order_id || !payment_method) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // Kiểm tra order thuộc về user này
    const [orders] = await promisePool.query(
      `SELECT o.*, t.code as table_code, t.name as table_name,
              c.name as customer_name
       FROM orders o
       LEFT JOIN tables t ON o.table_id = t.id
       LEFT JOIN customers c ON o.customer_id = c.id
       WHERE o.id = ? AND o.customer_id = ?`,
      [order_id, customer_id]
    );

    if (orders.length === 0) {
      return res.status(403).json({ error: 'Không có quyền thanh toán order này' });
    }

    const order = orders[0];

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Tạo mã hóa đơn
      const invoiceCode = `INV-${Date.now()}`;

      // Tạo hóa đơn với status 'pending' (chờ admin xác nhận)
      const [invoiceResult] = await connection.query(
        'INSERT INTO invoices (invoice_code, order_id, table_id, customer_id, customer_name, payment_method, status, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [invoiceCode, order_id, order.table_id, customer_id, order.customer_name || req.user.full_name || req.user.username, payment_method, 'pending', order.total_amount]
      );

      // Trừ tồn kho
      const [orderItems] = await connection.query(
        'SELECT * FROM order_items WHERE order_id = ?',
        [order_id]
      );

      for (const item of orderItems) {
        if (item.item_type === 'dish') {
          await connection.query(
            'UPDATE inventory SET quantity = quantity - ? WHERE dish_id = ?',
            [item.quantity, item.dish_id]
          );
        } else if (item.item_type === 'combo') {
          const [comboItems] = await connection.query(
            'SELECT * FROM combo_items WHERE combo_id = ?',
            [item.combo_id]
          );
          for (const comboItem of comboItems) {
            await connection.query(
              'UPDATE inventory SET quantity = quantity - ? WHERE dish_id = ?',
              [comboItem.quantity * item.quantity, comboItem.dish_id]
            );
          }
        }
      }

      // Lấy thông tin hóa đơn chi tiết
      const [invoice] = await connection.query(
        `SELECT i.*, t.code as table_code, t.name as table_name
         FROM invoices i
         LEFT JOIN tables t ON i.table_id = t.id
         WHERE i.id = ?`,
        [invoiceResult.insertId]
      );

      const [invoiceItems] = await connection.query(
        `SELECT oi.*, 
                COALESCE(d.name, c.name) as item_name,
                COALESCE(d.code, c.code) as item_code
         FROM order_items oi
         LEFT JOIN dishes d ON oi.dish_id = d.id AND oi.item_type = 'dish'
         LEFT JOIN combos c ON oi.combo_id = c.id AND oi.item_type = 'combo'
         WHERE oi.order_id = ?`,
        [order_id]
      );

      await connection.commit();
      res.json({ ...invoice[0], items: invoiceItems });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User xem hóa đơn của mình
router.get('/my-invoices', async (req, res) => {
  try {
    const customer_id = req.user.id;
    const query = `
      SELECT i.*, t.code as table_code, t.name as table_name
      FROM invoices i
      LEFT JOIN tables t ON i.table_id = t.id
      WHERE i.customer_id = ?
      ORDER BY i.payment_date DESC
    `;
    const [rows] = await promisePool.query(query, [customer_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

