const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);

// User tạo order
router.post('/', async (req, res) => {
  try {
    const { table_id, items } = req.body;
    const customer_id = req.user.id;
    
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
        'INSERT INTO orders (table_id, customer_id, order_date, status, total_amount) VALUES (?, ?, NOW(), ?, ?)',
        [table_id, customer_id, 'pending', totalAmount]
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

// User xem order của mình theo bàn
router.get('/table/:tableId', async (req, res) => {
  try {
    const customer_id = req.user.id;
    const query = `
      SELECT o.*, t.code as table_code, t.name as table_name
      FROM orders o
      LEFT JOIN tables t ON o.table_id = t.id
      WHERE o.table_id = ? AND o.customer_id = ? AND o.status != 'cancelled'
      ORDER BY o.order_date DESC
      LIMIT 1
    `;
    const [orders] = await promisePool.query(query, [req.params.tableId, customer_id]);
    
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

// User xem lịch sử đơn hàng của mình
router.get('/my-orders', async (req, res) => {
  try {
    const customer_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status;

    let query = `
      SELECT o.id, o.table_id, o.order_date, o.status, o.total_amount,
             t.code as table_code, t.name as table_name
      FROM orders o
      LEFT JOIN tables t ON o.table_id = t.id
      WHERE o.customer_id = ?
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM orders WHERE customer_id = ?';
    const params = [customer_id];
    const countParams = [customer_id];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY o.order_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [orders] = await promisePool.query(query, params);
    const [countResult] = await promisePool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User xem chi tiết đơn hàng của mình
router.get('/my-orders/:id', async (req, res) => {
  try {
    const customer_id = req.user.id;
    const orderId = req.params.id;

    const [orders] = await promisePool.query(
      `SELECT o.*, t.code as table_code, t.name as table_name
       FROM orders o
       LEFT JOIN tables t ON o.table_id = t.id
       WHERE o.id = ? AND o.customer_id = ?`,
      [orderId, customer_id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    const order = orders[0];
    const [items] = await promisePool.query(
      `SELECT oi.id, oi.item_type, oi.quantity, oi.unit_price, oi.subtotal,
              COALESCE(d.name, c.name) as item_name,
              COALESCE(d.code, c.code) as item_code,
              COALESCE(d.image_url, NULL) as item_image
       FROM order_items oi
       LEFT JOIN dishes d ON oi.dish_id = d.id AND oi.item_type = 'dish'
       LEFT JOIN combos c ON oi.combo_id = c.id AND oi.item_type = 'combo'
       WHERE oi.order_id = ?
       ORDER BY oi.id`,
      [orderId]
    );

    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User cập nhật order của mình
router.put('/:id', async (req, res) => {
  try {
    const { items } = req.body;
    const customer_id = req.user.id;
    
    if (!items) {
      return res.status(400).json({ error: 'Thiếu thông tin items' });
    }

    // Kiểm tra order thuộc về user này
    const [orders] = await promisePool.query(
      'SELECT id FROM orders WHERE id = ? AND customer_id = ?',
      [req.params.id, customer_id]
    );

    if (orders.length === 0) {
      return res.status(403).json({ error: 'Không có quyền cập nhật order này' });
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

