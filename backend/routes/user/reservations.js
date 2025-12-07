const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);

// User tìm bàn trống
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

// User đặt bàn
router.post('/', async (req, res) => {
  try {
    const { table_id, reservation_date, reservation_time, guest_count } = req.body;
    const customer_id = req.user.id; // Lấy từ token
    
    if (!table_id || !reservation_date || !reservation_time || !guest_count) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // Kiểm tra bàn có trống không
    const [existing] = await promisePool.query(
      `SELECT id FROM reservations 
       WHERE table_id = ? AND reservation_date = ? AND reservation_time = ? 
       AND status IN ('pending', 'confirmed')`,
      [table_id, reservation_date, reservation_time]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Bàn đã được đặt vào thời gian này' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO reservations (table_id, customer_id, reservation_date, reservation_time, guest_count) VALUES (?, ?, ?, ?, ?)',
      [table_id, customer_id, reservation_date, reservation_time, guest_count]
    );

    res.json({ id: result.insertId, message: 'Đặt bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User xem lịch sử đặt bàn của mình
router.get('/my-reservations', async (req, res) => {
  try {
    const customer_id = req.user.id;
    const query = `
      SELECT r.*, t.code as table_code, t.name as table_name
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      WHERE r.customer_id = ?
      ORDER BY r.reservation_date DESC, r.reservation_time DESC
    `;
    const [rows] = await promisePool.query(query, [customer_id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

