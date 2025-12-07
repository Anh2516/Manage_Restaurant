const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách tất cả đặt bàn với pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20; // Giảm limit mặc định xuống 20
    const offset = (page - 1) * limit;
    const status = req.query.status;
    const date = req.query.date;

    // Tối ưu: sử dụng INNER JOIN, chỉ select fields cần thiết, sử dụng index
    // JOIN với users để lấy full_name của user đặt bàn
    let query = `
      SELECT r.id, r.table_id, r.customer_id, r.reservation_date, r.reservation_time, 
             r.guest_count, r.status,
             t.code as table_code, t.name as table_name, 
             c.name as customer_name, c.phone as customer_phone,
             u.username as customer_username, u.full_name as customer_full_name, u.email as customer_email
      FROM reservations r
      INNER JOIN tables t ON r.table_id = t.id
      LEFT JOIN customers c ON r.customer_id = c.id
      LEFT JOIN users u ON r.customer_id = u.id
      WHERE 1=1
    `;
    let countQuery = `
      SELECT COUNT(*) as total
      FROM reservations r
      WHERE 1=1
    `;
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND r.status = ?';
      countQuery += ' AND r.status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (date) {
      query += ' AND r.reservation_date = ?';
      countQuery += ' AND r.reservation_date = ?';
      params.push(date);
      countParams.push(date);
    }

    query += ' ORDER BY r.reservation_date DESC, r.reservation_time DESC LIMIT ? OFFSET ?';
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

// Cập nhật trạng thái đặt bàn
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status || !['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    await promisePool.query(
      'UPDATE reservations SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    
    res.json({ message: 'Cập nhật trạng thái đặt bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa đặt bàn
router.delete('/:id', async (req, res) => {
  try {
    await promisePool.query('DELETE FROM reservations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Xóa đặt bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

