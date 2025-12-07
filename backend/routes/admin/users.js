const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Lấy danh sách users với pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    let query = `
      SELECT id, username, email, full_name, role, is_active, created_at, updated_at
      FROM users
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (username LIKE ? OR email LIKE ? OR full_name LIKE ?)';
      countQuery += ' AND (username LIKE ? OR email LIKE ? OR full_name LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
      countParams.push(searchPattern, searchPattern, searchPattern);
    }

    if (role) {
      query += ' AND role = ?';
      countQuery += ' AND role = ?';
      params.push(role);
      countParams.push(role);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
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

// Lấy chi tiết user
router.get('/:id', async (req, res) => {
  try {
    const [users] = await promisePool.query(
      'SELECT id, username, email, full_name, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy user' });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật user
router.put('/:id', async (req, res) => {
  try {
    const { full_name, role, is_active } = req.body;
    const userId = req.params.id;

    // Không cho phép cập nhật username, email, password qua route này
    const updates = [];
    const params = [];

    if (full_name !== undefined) {
      updates.push('full_name = ?');
      params.push(full_name);
    }

    if (role !== undefined) {
      const validRoles = ['admin', 'manager', 'staff', 'user'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Role không hợp lệ' });
      }
      updates.push('role = ?');
      params.push(role);
    }

    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Không có thông tin để cập nhật' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(userId);

    await promisePool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const [users] = await promisePool.query(
      'SELECT id, username, email, full_name, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    res.json({ message: 'Cập nhật user thành công', user: users[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa user (soft delete - set is_active = false)
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    // Không cho phép xóa chính mình
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ error: 'Không thể xóa chính mình' });
    }

    await promisePool.query(
      'UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId]
    );

    res.json({ message: 'Xóa user thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

