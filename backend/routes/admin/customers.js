const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách tất cả khách hàng với pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20; // Giảm limit mặc định xuống 20
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    let query = 'SELECT id, code, name, phone, email, address FROM customers';
    let countQuery = 'SELECT COUNT(*) as total FROM customers';
    const params = [];
    const countParams = [];

    if (search) {
      // Tối ưu: sử dụng FULLTEXT search nếu có, hoặc tối ưu LIKE query
      const whereClause = ' WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? OR code LIKE ?';
      query += whereClause;
      countQuery += whereClause;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY name LIMIT ? OFFSET ?';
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

// Cập nhật thông tin khách hàng
router.put('/:id', async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    await promisePool.query(
      'UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [name, phone, email, address, req.params.id]
    );
    res.json({ message: 'Cập nhật khách hàng thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa khách hàng
router.delete('/:id', async (req, res) => {
  try {
    await promisePool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Xóa khách hàng thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

