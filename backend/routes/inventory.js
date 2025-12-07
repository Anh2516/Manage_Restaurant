const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Nhập hàng
router.post('/import', async (req, res) => {
  try {
    const { dish_id, quantity, import_price } = req.body;
    
    if (!dish_id || !quantity || !import_price) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Tạo phiếu nhập
      const [importResult] = await connection.query(
        'INSERT INTO imports (dish_id, quantity, import_price, import_date) VALUES (?, ?, ?, NOW())',
        [dish_id, quantity, import_price]
      );

      // Cập nhật tồn kho
      const [inventory] = await connection.query(
        'SELECT * FROM inventory WHERE dish_id = ?',
        [dish_id]
      );

      if (inventory.length === 0) {
        // Tạo mới tồn kho
        await connection.query(
          'INSERT INTO inventory (dish_id, quantity) VALUES (?, ?)',
          [dish_id, quantity]
        );
      } else {
        // Cập nhật tồn kho
        await connection.query(
          'UPDATE inventory SET quantity = quantity + ? WHERE dish_id = ?',
          [quantity, dish_id]
        );
      }

      await connection.commit();
      res.json({ id: importResult.insertId, message: 'Nhập hàng thành công' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy danh sách tồn kho
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT i.*, d.code as dish_code, d.name as dish_name, d.category, d.current_price
      FROM inventory i
      JOIN dishes d ON i.dish_id = d.id
      ORDER BY d.name
    `;
    const [rows] = await promisePool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin tồn kho theo món ăn
router.get('/dish/:dishId', async (req, res) => {
  try {
    const query = `
      SELECT i.*, d.code as dish_code, d.name as dish_name, d.category, d.current_price
      FROM inventory i
      JOIN dishes d ON i.dish_id = d.id
      WHERE i.dish_id = ?
    `;
    const [rows] = await promisePool.query(query, [req.params.dishId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy tồn kho' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

