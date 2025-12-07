const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Tìm kiếm món ăn
router.post('/search', async (req, res) => {
  try {
    const { keyword } = req.body;
    
    if (!keyword) {
      return res.status(400).json({ error: 'Vui lòng nhập từ khóa tìm kiếm' });
    }

    const query = `
      SELECT id, code, category, name, description, current_price, image_url 
      FROM dishes 
      WHERE name LIKE ? OR code LIKE ? OR category LIKE ?
      ORDER BY name
      LIMIT 50
    `;
    
    const searchTerm = `%${keyword}%`;
    const [rows] = await promisePool.query(query, [searchTerm, searchTerm, searchTerm]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy danh sách tất cả món ăn
router.get('/', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM dishes ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin món ăn theo ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM dishes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tạo món ăn mới
router.post('/', async (req, res) => {
  try {
    const { code, category, name, description, current_price } = req.body;
    
    if (!code || !name || !current_price) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO dishes (code, category, name, description, current_price) VALUES (?, ?, ?, ?, ?)',
      [code, category, name, description || null, current_price]
    );
    
    // Tạo tồn kho mặc định
    await promisePool.query(
      'INSERT INTO inventory (dish_id, quantity) VALUES (?, 0)',
      [result.insertId]
    );
    
    res.json({ id: result.insertId, message: 'Tạo món ăn thành công' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Mã món ăn đã tồn tại' });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

