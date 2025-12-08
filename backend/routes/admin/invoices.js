const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin'));

// Lấy danh sách hóa đơn với pagination (tối ưu query)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20; // Giảm limit mặc định xuống 20
    const offset = (page - 1) * limit;
    const startDate = req.query.start_date;
    const endDate = req.query.end_date;
    const paymentMethod = req.query.payment_method;
    const status = req.query.status;

    // Tối ưu: chỉ select các field cần thiết, sử dụng index
    // JOIN với users để lấy username của khách hàng đặt hàng
    let query = `
      SELECT i.id, i.invoice_code, i.order_id, i.table_id, i.customer_id, 
             i.customer_name, i.payment_method, i.status, i.total_amount, i.payment_date,
             t.code as table_code, t.name as table_name,
             u.username as customer_username, u.full_name as customer_full_name
      FROM invoices i
      INNER JOIN tables t ON i.table_id = t.id
      LEFT JOIN orders o ON i.order_id = o.id
      LEFT JOIN users u ON o.customer_id = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM invoices i WHERE 1=1';
    const params = [];
    const countParams = [];

    if (startDate) {
      query += ' AND DATE(i.payment_date) >= ?';
      countQuery += ' AND DATE(i.payment_date) >= ?';
      params.push(startDate);
      countParams.push(startDate);
    }

    if (endDate) {
      query += ' AND DATE(i.payment_date) <= ?';
      countQuery += ' AND DATE(i.payment_date) <= ?';
      params.push(endDate);
      countParams.push(endDate);
    }

    if (paymentMethod) {
      query += ' AND i.payment_method = ?';
      countQuery += ' AND i.payment_method = ?';
      params.push(paymentMethod);
      countParams.push(paymentMethod);
    }

    if (status) {
      query += ' AND i.status = ?';
      countQuery += ' AND i.status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY i.created_at DESC LIMIT ? OFFSET ?';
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

// Lấy chi tiết hóa đơn
router.get('/:id', async (req, res) => {
  try {
    const [invoices] = await promisePool.query(
      `SELECT i.*, t.code as table_code, t.name as table_name,
              u.username as customer_username, u.full_name as customer_full_name
       FROM invoices i
       LEFT JOIN tables t ON i.table_id = t.id
       LEFT JOIN orders o ON i.order_id = o.id
       LEFT JOIN users u ON o.customer_id = u.id
       WHERE i.id = ?`,
      [req.params.id]
    );

    if (invoices.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy hóa đơn' });
    }

    const invoice = invoices[0];
    const [items] = await promisePool.query(
      `SELECT oi.id, oi.item_type, oi.quantity, oi.unit_price, oi.subtotal,
              COALESCE(d.name, c.name) as item_name,
              COALESCE(d.code, c.code) as item_code
       FROM order_items oi
       LEFT JOIN dishes d ON oi.dish_id = d.id AND oi.item_type = 'dish'
       LEFT JOIN combos c ON oi.combo_id = c.id AND oi.item_type = 'combo'
       WHERE oi.order_id = ?
       ORDER BY oi.id`,
      [invoice.order_id]
    );

    res.json({ ...invoice, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật trạng thái và phương thức thanh toán hóa đơn
router.patch('/:id', async (req, res) => {
  try {
    const { status, payment_method } = req.body;
    
    if (status) {
      const validStatuses = ['pending', 'paid', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
      }
    }

    if (payment_method) {
      const validMethods = ['cash', 'transfer'];
      if (!validMethods.includes(payment_method)) {
        return res.status(400).json({ error: 'Phương thức thanh toán không hợp lệ' });
      }
    }

    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (payment_method) {
      updates.push('payment_method = ?');
      params.push(payment_method);
    }

    // Nếu cập nhật status thành 'paid', set payment_date
    if (status === 'paid' && !req.body.payment_date) {
      updates.push('payment_date = NOW()');
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Không có thông tin để cập nhật' });
    }

    params.push(req.params.id);

    // Lấy thông tin invoice trước khi cập nhật để lấy table_id
    const [invoiceBefore] = await promisePool.query(
      'SELECT table_id FROM invoices WHERE id = ?',
      [req.params.id]
    );

    await promisePool.query(
      `UPDATE invoices SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    // Nếu cập nhật status thành 'paid', set bàn về 'available'
    if (status === 'paid' && invoiceBefore.length > 0) {
      await promisePool.query(
        'UPDATE tables SET status = ? WHERE id = ?',
        ['available', invoiceBefore[0].table_id]
      );
    }

    // Lấy lại thông tin hóa đơn đã cập nhật
    const [invoices] = await promisePool.query(
      `SELECT i.*, t.code as table_code, t.name as table_name,
              u.username as customer_username, u.full_name as customer_full_name
       FROM invoices i
       LEFT JOIN tables t ON i.table_id = t.id
       LEFT JOIN orders o ON i.order_id = o.id
       LEFT JOIN users u ON o.customer_id = u.id
       WHERE i.id = ?`,
      [req.params.id]
    );

    res.json({ message: 'Cập nhật hóa đơn thành công', invoice: invoices[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

