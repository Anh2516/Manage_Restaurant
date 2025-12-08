const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Lấy danh sách tất cả bàn
router.get('/', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM tables ORDER BY code');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tìm bàn trống theo ngày và giờ
router.post('/search-available', async (req, res) => {
  try {
    const { date, time, guest_count } = req.body;
    
    if (!date || !time || !guest_count) {
      return res.status(400).json({ error: 'Thiếu thông tin: date, time, guest_count' });
    }

    const query = `
      SELECT t.* 
      FROM tables t
      WHERE t.max_capacity >= ?
      AND t.status = 'available'
      AND t.id NOT IN (
        SELECT DISTINCT r.table_id 
        FROM reservations r
        WHERE r.reservation_date = ?
        AND r.reservation_time = ?
        AND r.status IN ('pending', 'confirmed')
      )
      ORDER BY t.code
    `;

    const [rows] = await promisePool.query(query, [guest_count, date, time]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin bàn theo ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM tables WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy bàn' });
    }
    res.json(rows[0]);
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

module.exports = router;

