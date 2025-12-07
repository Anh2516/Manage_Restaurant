const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const { promisePool } = require('../../config/database');

// User chỉ cần đăng nhập để xem menu
router.use(authMiddleware);

// Lấy danh sách món ăn (user chỉ xem các món đang active)
router.get('/dishes', async (req, res) => {
  try {
    const [rows] = await promisePool.query(
      'SELECT id, code, category, name, description, current_price, image_url FROM dishes WHERE is_active = TRUE ORDER BY category, name'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy danh sách combo (user chỉ xem)
router.get('/combos', async (req, res) => {
  try {
    const [rows] = await promisePool.query(
      'SELECT id, code, name, description, current_price FROM combos ORDER BY name'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy chi tiết combo
router.get('/combos/:id', async (req, res) => {
  try {
    const [combo] = await promisePool.query('SELECT * FROM combos WHERE id = ?', [req.params.id]);
    if (combo.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy combo' });
    }

    const [items] = await promisePool.query(
      `SELECT ci.*, d.code as dish_code, d.name as dish_name, d.current_price as dish_price
       FROM combo_items ci
       JOIN dishes d ON ci.dish_id = d.id
       WHERE ci.combo_id = ?`,
      [req.params.id]
    );

    res.json({ ...combo[0], items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

