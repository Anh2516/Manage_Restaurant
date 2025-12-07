const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách tất cả combo với pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20; // Giảm limit mặc định xuống 20
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    let query = 'SELECT id, code, name, description, current_price FROM combos WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM combos WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (name LIKE ? OR code LIKE ?)';
      countQuery += ' AND (name LIKE ? OR code LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await promisePool.query(query, params);
    const [countResult] = await promisePool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tạo combo mới
router.post('/', async (req, res) => {
  try {
    const { code, name, description, current_price, items } = req.body;
    
    if (!code || !name || !current_price) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      const [result] = await connection.query(
        'INSERT INTO combos (code, name, description, current_price) VALUES (?, ?, ?, ?)',
        [code, name, description || null, current_price]
      );

      const comboId = result.insertId;

      // Thêm items vào combo
      if (items && items.length > 0) {
        for (const item of items) {
          await connection.query(
            'INSERT INTO combo_items (combo_id, dish_id, quantity) VALUES (?, ?, ?)',
            [comboId, item.dish_id, item.quantity || 1]
          );
        }
      }

      await connection.commit();
      res.json({ id: comboId, message: 'Tạo combo thành công' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Mã combo đã tồn tại' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật combo
router.put('/:id', async (req, res) => {
  try {
    const { name, description, current_price, items } = req.body;
    
    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      await connection.query(
        'UPDATE combos SET name = ?, description = ?, current_price = ? WHERE id = ?',
        [name, description, current_price, req.params.id]
      );

      // Xóa items cũ
      await connection.query('DELETE FROM combo_items WHERE combo_id = ?', [req.params.id]);

      // Thêm items mới
      if (items && items.length > 0) {
        for (const item of items) {
          await connection.query(
            'INSERT INTO combo_items (combo_id, dish_id, quantity) VALUES (?, ?, ?)',
            [req.params.id, item.dish_id, item.quantity || 1]
          );
        }
      }

      await connection.commit();
      res.json({ message: 'Cập nhật combo thành công' });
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

// Xóa combo
router.delete('/:id', async (req, res) => {
  try {
    await promisePool.query('DELETE FROM combos WHERE id = ?', [req.params.id]);
    res.json({ message: 'Xóa combo thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

