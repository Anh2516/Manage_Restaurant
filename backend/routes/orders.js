const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Tạo order mới
router.post('/', async (req, res) => {
  try {
    const { table_id, customer_id, reservation_id, items } = req.body;
    
    if (!table_id || !items || items.length === 0) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Tính tổng tiền
      let totalAmount = 0;
      for (const item of items) {
        totalAmount += item.subtotal;
      }

      // Tạo order với status 'pending' mặc định
      const [orderResult] = await connection.query(
        'INSERT INTO orders (table_id, customer_id, reservation_id, order_date, status, total_amount) VALUES (?, ?, ?, NOW(), ?, ?)',
        [table_id, customer_id || null, reservation_id || null, 'pending', totalAmount]
      );

      const orderId = orderResult.insertId;

      // Thêm order items
      for (const item of items) {
        await connection.query(
          'INSERT INTO order_items (order_id, dish_id, combo_id, item_type, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            orderId,
            item.item_type === 'dish' ? item.item_id : null,
            item.item_type === 'combo' ? item.item_id : null,
            item.item_type,
            item.quantity,
            item.unit_price,
            item.subtotal
          ]
        );
      }

      // Cập nhật status của bàn thành 'occupied'
      await connection.query(
        'UPDATE tables SET status = ? WHERE id = ?',
        ['occupied', table_id]
      );

      await connection.commit();
      res.json({ id: orderId, message: 'Tạo order thành công' });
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

// Lấy order theo bàn
router.get('/table/:tableId', async (req, res) => {
  try {
    const query = `
      SELECT o.*, t.code as table_code, t.name as table_name,
             c.name as customer_name
      FROM orders o
      LEFT JOIN tables t ON o.table_id = t.id
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE o.table_id = ? AND o.status != 'cancelled'
      ORDER BY o.order_date DESC
      LIMIT 1
    `;
    const [orders] = await promisePool.query(query, [req.params.tableId]);
    
    if (orders.length === 0) {
      return res.json(null);
    }

    const order = orders[0];
    
    // Lấy chi tiết items
    const [items] = await promisePool.query(
      `SELECT oi.*, 
              COALESCE(d.name, c.name) as item_name,
              COALESCE(d.code, c.code) as item_code
       FROM order_items oi
       LEFT JOIN dishes d ON oi.dish_id = d.id AND oi.item_type = 'dish'
       LEFT JOIN combos c ON oi.combo_id = c.id AND oi.item_type = 'combo'
       WHERE oi.order_id = ?`,
      [order.id]
    );

    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật order (thêm/sửa/xóa items)
router.put('/:id', async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!items) {
      return res.status(400).json({ error: 'Thiếu thông tin items' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Xóa items cũ
      await connection.query('DELETE FROM order_items WHERE order_id = ?', [req.params.id]);

      // Tính tổng tiền mới
      let totalAmount = 0;
      for (const item of items) {
        totalAmount += item.subtotal;
      }

      // Thêm items mới
      for (const item of items) {
        await connection.query(
          'INSERT INTO order_items (order_id, dish_id, combo_id, item_type, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            req.params.id,
            item.item_type === 'dish' ? item.item_id : null,
            item.item_type === 'combo' ? item.item_id : null,
            item.item_type,
            item.quantity,
            item.unit_price,
            item.subtotal
          ]
        );
      }

      // Cập nhật tổng tiền
      await connection.query(
        'UPDATE orders SET total_amount = ? WHERE id = ?',
        [totalAmount, req.params.id]
      );

      await connection.commit();
      res.json({ message: 'Cập nhật order thành công' });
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

module.exports = router;

