const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');
const { upload, handleMulterError } = require('../../middleware/upload');
const path = require('path');
const fs = require('fs');

// Tất cả routes đều yêu cầu admin
router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách tất cả món ăn với pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20; // Giảm limit mặc định xuống 20
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const category = req.query.category || '';

    let query = 'SELECT id, code, category, name, description, current_price, image_url, is_active FROM dishes WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM dishes WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (name LIKE ? OR code LIKE ?)';
      countQuery += ' AND (name LIKE ? OR code LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm);
    }

    if (category) {
      query += ' AND category = ?';
      countQuery += ' AND category = ?';
      params.push(category);
      countParams.push(category);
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

// Upload ảnh món ăn (phải đặt trước route /:id để tránh conflict)
router.post('/upload-image', upload.single('image'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Không có file được upload' });
    }

    const imageUrl = `/uploads/dishes/${req.file.filename}`;
    res.json({ image_url: imageUrl, message: 'Upload ảnh thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle trạng thái hiển thị món ăn
router.patch('/:id/toggle-active', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT is_active FROM dishes WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }
    const newStatus = !rows[0].is_active;
    await promisePool.query('UPDATE dishes SET is_active = ? WHERE id = ?', [newStatus, req.params.id]);
    res.json({ is_active: newStatus, message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin món ăn theo ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await promisePool.query('SELECT id, code, category, name, description, current_price, image_url, is_active FROM dishes WHERE id = ?', [req.params.id]);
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
    const { code, category, name, description, current_price, image_url, is_active } = req.body;

    if (!code || !name || !current_price) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const [result] = await promisePool.query(
      'INSERT INTO dishes (code, category, name, description, current_price, image_url, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [code, category, name, description || null, current_price, image_url || null, is_active !== undefined ? is_active : true]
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

// Cập nhật món ăn
router.put('/:id', async (req, res) => {
  try {
    const { category, name, description, current_price, image_url, is_active } = req.body;
    
    // Lấy ảnh cũ để xóa nếu có ảnh mới
    const [oldDish] = await promisePool.query('SELECT image_url FROM dishes WHERE id = ?', [req.params.id]);
    const oldImageUrl = oldDish[0]?.image_url;

    await promisePool.query(
      'UPDATE dishes SET category = ?, name = ?, description = ?, current_price = ?, image_url = ?, is_active = ? WHERE id = ?',
      [category, name, description, current_price, image_url || null, is_active !== undefined ? is_active : true, req.params.id]
    );

    // Xóa ảnh cũ nếu có ảnh mới và ảnh cũ là file local (không phải URL)
    if (image_url && oldImageUrl && oldImageUrl !== image_url && oldImageUrl.startsWith('/uploads/')) {
      const oldImagePath = path.join(__dirname, '..', oldImageUrl);
      try {
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      } catch (err) {
        console.error('Error deleting old image:', err);
        // Không throw error, chỉ log để không ảnh hưởng đến việc update
      }
    }
    
    res.json({ message: 'Cập nhật món ăn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa món ăn
router.delete('/:id', async (req, res) => {
  try {
    // Lấy ảnh để xóa file
    const [dish] = await promisePool.query('SELECT image_url FROM dishes WHERE id = ?', [req.params.id]);
    const imageUrl = dish[0]?.image_url;

    await promisePool.query('DELETE FROM dishes WHERE id = ?', [req.params.id]);

    // Xóa file ảnh nếu có
    if (imageUrl && imageUrl.startsWith('/uploads/')) {
      const imagePath = path.join(__dirname, '..', imageUrl);
      try {
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (err) {
        console.error('Error deleting image file:', err);
        // Không throw error, chỉ log để không ảnh hưởng đến việc xóa dish
      }
    }

    res.json({ message: 'Xóa món ăn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

