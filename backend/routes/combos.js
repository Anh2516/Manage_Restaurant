const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Lấy danh sách tất cả combo
router.get('/', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM combos ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin combo kèm danh sách món ăn
router.get('/:id', async (req, res) => {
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

// Tìm kiếm combo
router.post('/search', async (req, res) => {
  try {
    const { keyword } = req.body;
    
    if (!keyword) {
      return res.status(400).json({ error: 'Vui lòng nhập từ khóa tìm kiếm' });
    }

    const query = `
      SELECT id, code, name, description, current_price 
      FROM combos 
      WHERE name LIKE ? OR code LIKE ?
      ORDER BY name
      LIMIT 50
    `;
    
    const searchTerm = `%${keyword}%`;
    const [rows] = await promisePool.query(query, [searchTerm, searchTerm]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

