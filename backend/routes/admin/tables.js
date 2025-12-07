const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách tất cả bàn (tối ưu: chỉ select các field cần thiết, sử dụng index)
router.get('/', async (req, res) => {
  try {
    // Tables thường ít nên không cần pagination, nhưng vẫn tối ưu query
    const [rows] = await promisePool.query(
      'SELECT id, code, name, max_capacity, description FROM tables ORDER BY code LIMIT 100'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tạo bàn mới
router.post('/', async (req, res) => {
  try {
    const { code, name, max_capacity, description } = req.body;
    const [result] = await promisePool.query(
      'INSERT INTO tables (code, name, max_capacity, description) VALUES (?, ?, ?, ?)',
      [code, name, max_capacity, description]
    );
    res.json({ id: result.insertId, message: 'Tạo bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật bàn
router.put('/:id', async (req, res) => {
  try {
    const { code, name, max_capacity, description } = req.body;
    await promisePool.query(
      'UPDATE tables SET code = ?, name = ?, max_capacity = ?, description = ? WHERE id = ?',
      [code, name, max_capacity, description, req.params.id]
    );
    res.json({ message: 'Cập nhật bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa bàn
router.delete('/:id', async (req, res) => {
  try {
    await promisePool.query('DELETE FROM tables WHERE id = ?', [req.params.id]);
    res.json({ message: 'Xóa bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

