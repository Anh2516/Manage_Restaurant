const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Tìm kiếm khách hàng
router.post('/search', async (req, res) => {
  try {
    const { keyword } = req.body;
    
    if (!keyword) {
      return res.status(400).json({ error: 'Vui lòng nhập từ khóa tìm kiếm' });
    }

    const query = `
      SELECT id, code, name, phone, email, address 
      FROM customers 
      WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? OR code LIKE ?
      ORDER BY name
      LIMIT 50
    `;
    
    const searchTerm = `%${keyword}%`;
    const [rows] = await promisePool.query(query, [searchTerm, searchTerm, searchTerm, searchTerm]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy danh sách tất cả khách hàng
router.get('/', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM customers ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin khách hàng theo ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy khách hàng' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tạo khách hàng mới
router.post('/', async (req, res) => {
  try {
    const { code, name, phone, email, address } = req.body;
    
    if (!code || !name) {
      return res.status(400).json({ error: 'Mã và tên khách hàng là bắt buộc' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO customers (code, name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
      [code, name, phone || null, email || null, address || null]
    );
    res.json({ id: result.insertId, message: 'Tạo khách hàng thành công' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Mã khách hàng đã tồn tại' });
    }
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

module.exports = router;

