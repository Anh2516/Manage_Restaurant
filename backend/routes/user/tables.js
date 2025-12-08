const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);

// User xem danh sách bàn (lọc bàn đang được sử dụng)
router.get('/', async (req, res) => {
  try {
    // Lấy danh sách bàn với status
    // Bàn có status = 'available' là bàn trống, có thể chọn
    // Bàn có status = 'reserved' hoặc 'occupied' là bàn đang được sử dụng
    const query = `
      SELECT t.id, t.code, t.name, t.max_capacity, t.description, t.status,
             CASE 
               WHEN t.status != 'available' THEN 1
               ELSE 0
             END as is_occupied
      FROM tables t
      ORDER BY t.code
    `;
    const [rows] = await promisePool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

