const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Thanh toán
router.post('/', async (req, res) => {
  try {
    const { order_id, payment_method } = req.body;
    
    if (!order_id || !payment_method) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Lấy thông tin order
      const [orders] = await connection.query(
        `SELECT o.*, t.code as table_code, t.name as table_name,
                c.id as customer_id, c.name as customer_name
         FROM orders o
         LEFT JOIN tables t ON o.table_id = t.id
         LEFT JOIN customers c ON o.customer_id = c.id
         WHERE o.id = ?`,
        [order_id]
      );

      if (orders.length === 0) {
        throw new Error('Không tìm thấy order');
      }

      const order = orders[0];

      // Tạo mã hóa đơn
      const invoiceCode = `INV-${Date.now()}`;

      // Tạo hóa đơn
      const [invoiceResult] = await connection.query(
        'INSERT INTO invoices (invoice_code, order_id, table_id, customer_id, customer_name, payment_method, total_amount, payment_date) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
        [invoiceCode, order_id, order.table_id, order.customer_id, order.customer_name, payment_method, order.total_amount]
      );

      // Cập nhật trạng thái order
      await connection.query(
        'UPDATE orders SET status = ? WHERE id = ?',
        ['served', order_id]
      );

      // Cập nhật status của bàn thành 'available' (đã thanh toán xong)
      await connection.query(
        'UPDATE tables SET status = ? WHERE id = ?',
        ['available', order.table_id]
      );

      // Trừ tồn kho
      const [orderItems] = await connection.query(
        'SELECT * FROM order_items WHERE order_id = ?',
        [order_id]
      );

      for (const item of orderItems) {
        if (item.item_type === 'dish') {
          // Trừ tồn kho món ăn
          await connection.query(
            'UPDATE inventory SET quantity = quantity - ? WHERE dish_id = ?',
            [item.quantity, item.dish_id]
          );
        } else if (item.item_type === 'combo') {
          // Trừ tồn kho các món trong combo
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

// Lấy hóa đơn theo ID
router.get('/invoice/:id', async (req, res) => {
  try {
    const [invoices] = await promisePool.query(
      `SELECT i.*, t.code as table_code, t.name as table_name
       FROM invoices i
       LEFT JOIN tables t ON i.table_id = t.id
       WHERE i.id = ?`,
      [req.params.id]
    );

    if (invoices.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy hóa đơn' });
    }

    const invoice = invoices[0];
    const [items] = await promisePool.query(
      `SELECT oi.*, 
              COALESCE(d.name, c.name) as item_name,
              COALESCE(d.code, c.code) as item_code
       FROM order_items oi
       LEFT JOIN dishes d ON oi.dish_id = d.id AND oi.item_type = 'dish'
       LEFT JOIN combos c ON oi.combo_id = c.id AND oi.item_type = 'combo'
       WHERE oi.order_id = ?`,
      [invoice.order_id]
    );

    res.json({ ...invoice, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

