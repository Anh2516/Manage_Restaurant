const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Tạo đặt bàn mới
router.post('/', async (req, res) => {
  try {
    const { table_id, customer_id, reservation_date, reservation_time, guest_count } = req.body;
    
    if (!table_id || !reservation_date || !reservation_time || !guest_count) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // Kiểm tra bàn có trống không và có status = 'available' không
    const [tableCheck] = await promisePool.query(
      'SELECT id, status FROM tables WHERE id = ?',
      [table_id]
    );

    if (tableCheck.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy bàn' });
    }

    if (tableCheck[0].status !== 'available') {
      return res.status(400).json({ error: 'Bàn này đã được đặt hoặc đang được sử dụng' });
    }

    // Kiểm tra bàn có được đặt vào thời gian này chưa
    const [existing] = await promisePool.query(
      `SELECT id FROM reservations 
       WHERE table_id = ? AND reservation_date = ? AND reservation_time = ? 
       AND status IN ('pending', 'confirmed')`,
      [table_id, reservation_date, reservation_time]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Bàn đã được đặt vào thời gian này' });
    }

    const connection = await promisePool.getConnection();
    await connection.beginTransaction();

    try {
      // Tạo reservation
      const [result] = await connection.query(
        'INSERT INTO reservations (table_id, customer_id, reservation_date, reservation_time, guest_count) VALUES (?, ?, ?, ?, ?)',
        [table_id, customer_id || null, reservation_date, reservation_time, guest_count]
      );

      // Cập nhật status của bàn thành 'reserved'
      await connection.query(
        'UPDATE tables SET status = ? WHERE id = ?',
        ['reserved', table_id]
      );

      await connection.commit();
      res.json({ id: result.insertId, message: 'Đặt bàn thành công' });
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

// Lấy danh sách đặt bàn
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT r.*, t.code as table_code, t.name as table_name, 
             c.name as customer_name, c.phone as customer_phone
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      LEFT JOIN customers c ON r.customer_id = c.id
      ORDER BY r.reservation_date DESC, r.reservation_time DESC
    `;
    const [rows] = await promisePool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy thông tin đặt bàn theo ID
router.get('/:id', async (req, res) => {
  try {
    const query = `
      SELECT r.*, t.code as table_code, t.name as table_name, t.max_capacity,
             c.id as customer_id, c.code as customer_code, c.name as customer_name, 
             c.phone as customer_phone, c.email as customer_email, c.address as customer_address
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      LEFT JOIN customers c ON r.customer_id = c.id
      WHERE r.id = ?
    `;
    const [rows] = await promisePool.query(query, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

