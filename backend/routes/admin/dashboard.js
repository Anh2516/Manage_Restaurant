const express = require('express');
const router = express.Router();
const authMiddleware = require('../../middleware/auth');
const checkRole = require('../../middleware/role');
const { promisePool } = require('../../config/database');

router.use(authMiddleware);
router.use(checkRole('admin', 'manager'));

// Dashboard stats - tối ưu với single query
router.get('/stats', async (req, res) => {
  try {
    // Sử dụng UNION ALL và subquery để tối ưu - chỉ 1 query thay vì nhiều queries
    const [stats] = await promisePool.query(`
      SELECT 
        (SELECT COUNT(*) FROM customers) as total_customers,
        (SELECT COUNT(*) FROM dishes) as total_dishes,
        (SELECT COUNT(*) FROM combos) as total_combos,
        (SELECT COUNT(*) FROM tables) as total_tables,
        (SELECT COUNT(*) FROM reservations WHERE status = 'pending') as pending_reservations,
        (SELECT COUNT(*) FROM reservations WHERE status = 'confirmed') as confirmed_reservations,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') as pending_orders,
        (SELECT COUNT(*) FROM invoices WHERE DATE(payment_date) = CURDATE()) as today_invoices,
        (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE DATE(payment_date) = CURDATE()) as today_revenue,
        (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE MONTH(payment_date) = MONTH(CURDATE()) AND YEAR(payment_date) = YEAR(CURDATE())) as month_revenue
    `);

    res.json(stats[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

