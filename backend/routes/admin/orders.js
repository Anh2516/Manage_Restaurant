const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách orders với pagination và filter
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status;
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;

    let query = `
      SELECT o.id, o.table_id, o.customer_id, o.order_date, o.status, o.total_amount,
             t.code as table_code, t.name as table_name,
             c.name as customer_name, c.phone as customer_phone,
             u.username as customer_username, u.full_name as customer_full_name, u.email as user_email
      FROM orders o
      INNER JOIN tables t ON o.table_id = t.id
      LEFT JOIN customers c ON o.customer_id = c.id
      LEFT JOIN users u ON o.customer_id = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND o.status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (startDate) {
      query += ' AND DATE(o.order_date) >= ?';
      countQuery += ' AND DATE(o.order_date) >= ?';
      params.push(startDate);
      countParams.push(startDate);
    }

    if (endDate) {
      query += ' AND DATE(o.order_date) <= ?';
      countQuery += ' AND DATE(o.order_date) <= ?';
      params.push(endDate);
      countParams.push(endDate);
    }

    query += ' ORDER BY o.order_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await promisePool.query(query, params);
    const [countResult] = await promisePool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      data: rows,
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

// Lấy chi tiết order
router.get('/:id', async (req, res) => {
  try {
    const [orders] = await promisePool.query(
      `SELECT o.*, t.code as table_code, t.name as table_name,
              c.name as customer_name, c.phone as customer_phone,
              u.username as customer_username, u.full_name as customer_full_name, u.email as user_email
       FROM orders o
       LEFT JOIN tables t ON o.table_id = t.id
       LEFT JOIN customers c ON o.customer_id = c.id
       LEFT JOIN users u ON o.customer_id = u.id
       WHERE o.id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy order' });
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
      [req.params.id]
    );

    res.json({ ...order, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật trạng thái order
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'preparing', 'ready', 'served', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    await promisePool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    res.json({ message: 'Cập nhật trạng thái thành công', status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

