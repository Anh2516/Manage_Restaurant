const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin'));

// Lấy danh sách tất cả bàn với thông tin khách hàng (nếu có)
router.get('/', async (req, res) => {
  try {
    const search = req.query.search || '';
    const status = req.query.status || '';

    // Bước 1: Lấy tất cả các bàn với filter
    let tableQuery = `
      SELECT 
        t.id,
        t.code as table_code,
        t.name as table_name,
        t.status as table_status,
        t.max_capacity
      FROM tables t
      WHERE 1=1
    `;
    const tableParams = [];

    // Lọc theo trạng thái bàn
    if (status) {
      tableQuery += ' AND t.status = ?';
      tableParams.push(status);
    }

    // Lọc theo search (ID bàn, mã bàn, tên bàn)
    if (search) {
      tableQuery += ' AND (t.id LIKE ? OR t.code LIKE ? OR t.name LIKE ?)';
      const searchPattern = `%${search}%`;
      tableParams.push(searchPattern, searchPattern, searchPattern);
    }

    tableQuery += ' ORDER BY t.code ASC';

    const [tables] = await promisePool.query(tableQuery, tableParams);

    if (tables.length === 0) {
      return res.json({ data: [] });
    }

    // Bước 2: Lấy tất cả reservation đang active cho các bàn không trống
    const tableIds = tables.filter(t => t.table_status !== 'available').map(t => t.id);
    let reservationsMap = new Map();
    
    if (tableIds.length > 0) {
      // Lấy reservation mới nhất cho mỗi bàn
      const [reservations] = await promisePool.query(`
        SELECT 
          r1.table_id,
          r1.id as reservation_id,
          COALESCE(u.full_name, u.username, c.name) as customer_name,
          u.email as customer_email
        FROM reservations r1
        LEFT JOIN users u ON r1.customer_id = u.id
        LEFT JOIN customers c ON r1.customer_id = c.id
        WHERE r1.table_id IN (${tableIds.map(() => '?').join(',')})
        AND r1.status IN ('pending', 'confirmed')
        AND NOT EXISTS (
          SELECT 1 FROM reservations r2
          WHERE r2.table_id = r1.table_id
          AND r2.status IN ('pending', 'confirmed')
          AND (
            r2.reservation_date > r1.reservation_date
            OR (r2.reservation_date = r1.reservation_date AND r2.reservation_time > r1.reservation_time)
            OR (r2.reservation_date = r1.reservation_date AND r2.reservation_time = r1.reservation_time AND r2.id > r1.id)
          )
        )
      `, tableIds);

      reservations.forEach(r => {
        reservationsMap.set(r.table_id, {
          customer_name: r.customer_name,
          customer_email: r.customer_email,
        });
      });
    }

    // Bước 3: Lấy tất cả order đang active cho các bàn không có reservation
    const tablesWithoutReservation = tables.filter(t => 
      t.table_status !== 'available' && !reservationsMap.has(t.id)
    ).map(t => t.id);

    let ordersMap = new Map();
    
    if (tablesWithoutReservation.length > 0) {
      // Lấy order mới nhất cho mỗi bàn
      const [orders] = await promisePool.query(`
        SELECT 
          o1.table_id,
          COALESCE(u.full_name, u.username, c.name) as customer_name,
          u.email as customer_email
        FROM orders o1
        LEFT JOIN users u ON o1.customer_id = u.id
        LEFT JOIN customers c ON o1.customer_id = c.id
        WHERE o1.table_id IN (${tablesWithoutReservation.map(() => '?').join(',')})
        AND o1.status != 'cancelled'
        AND NOT EXISTS (
          SELECT 1 FROM invoices i
          WHERE i.order_id = o1.id AND i.status = 'paid'
        )
        AND NOT EXISTS (
          SELECT 1 FROM orders o2
          WHERE o2.table_id = o1.table_id
          AND o2.status != 'cancelled'
          AND NOT EXISTS (
            SELECT 1 FROM invoices i2
            WHERE i2.order_id = o2.id AND i2.status = 'paid'
          )
          AND (
            o2.order_date > o1.order_date
            OR (o2.order_date = o1.order_date AND o2.id > o1.id)
          )
        )
      `, tablesWithoutReservation);

      orders.forEach(o => {
        ordersMap.set(o.table_id, {
          customer_name: o.customer_name,
          customer_email: o.customer_email,
        });
      });
    }

    // Bước 4: Kết hợp dữ liệu
    const result = tables.map(table => {
      let customerName = null;
      let customerEmail = null;

      // Chỉ lấy thông tin khách hàng khi bàn không trống
      if (table.table_status !== 'available') {
        const reservationInfo = reservationsMap.get(table.id);
        const orderInfo = ordersMap.get(table.id);
        
        if (reservationInfo) {
          customerName = reservationInfo.customer_name;
          customerEmail = reservationInfo.customer_email;
        } else if (orderInfo) {
          customerName = orderInfo.customer_name;
          customerEmail = orderInfo.customer_email;
        }
      }

      return {
        id: table.id,
        table_code: table.table_code,
        table_name: table.table_name,
        table_status: table.table_status,
        max_capacity: table.max_capacity,
        customer_name: customerName,
        customer_email: customerEmail,
      };
    });

    // Bước 5: Lọc theo tên khách hàng nếu có search
    let filteredResult = result;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredResult = result.filter(table => {
        const matchesTable = table.id.toString().includes(search) ||
                           table.table_code.toLowerCase().includes(searchLower) ||
                           table.table_name.toLowerCase().includes(searchLower);
        const matchesCustomer = table.customer_name && 
                               table.customer_name.toLowerCase().includes(searchLower);
        return matchesTable || matchesCustomer;
      });
    }

    res.json({
      data: filteredResult,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cập nhật trạng thái đặt bàn
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status || !['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    // Lấy thông tin reservation để lấy table_id
    const [reservations] = await promisePool.query(
      'SELECT table_id FROM reservations WHERE id = ?',
      [req.params.id]
    );

    if (reservations.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    const tableId = reservations[0].table_id;

    await promisePool.query(
      'UPDATE reservations SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    // Nếu hủy reservation (status = 'cancelled'), set bàn về 'available'
    // Chỉ set về 'available' nếu bàn không có order đang active
    if (status === 'cancelled') {
      const [activeOrders] = await promisePool.query(
        `SELECT id FROM orders 
         WHERE table_id = ? AND status != 'cancelled'
         AND NOT EXISTS (
           SELECT 1 FROM invoices i 
           WHERE i.order_id = orders.id AND i.status = 'paid'
         )`,
        [tableId]
      );

      // Chỉ set về 'available' nếu không có order đang active
      if (activeOrders.length === 0) {
        await promisePool.query(
          'UPDATE tables SET status = ? WHERE id = ?',
          ['available', tableId]
        );
      }
    }
    
    res.json({ message: 'Cập nhật trạng thái đặt bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xóa đặt bàn
router.delete('/:id', async (req, res) => {
  try {
    // Lấy thông tin reservation để lấy table_id
    const [reservations] = await promisePool.query(
      'SELECT table_id FROM reservations WHERE id = ?',
      [req.params.id]
    );

    if (reservations.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    const tableId = reservations[0].table_id;

    await promisePool.query('DELETE FROM reservations WHERE id = ?', [req.params.id]);

    // Kiểm tra xem bàn có order đang active không
    const [activeOrders] = await promisePool.query(
      `SELECT id FROM orders 
       WHERE table_id = ? AND status != 'cancelled'
       AND NOT EXISTS (
         SELECT 1 FROM invoices i 
         WHERE i.order_id = orders.id AND i.status = 'paid'
       )`,
      [tableId]
    );

    // Chỉ set về 'available' nếu không có order đang active
    if (activeOrders.length === 0) {
      await promisePool.query(
        'UPDATE tables SET status = ? WHERE id = ?',
        ['available', tableId]
      );
    }

    res.json({ message: 'Xóa đặt bàn thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

