const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);

// User xem danh sách bàn
router.get('/', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT id, code, name, max_capacity, description FROM tables ORDER BY code');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

