const express = require('express');
const router = express.Router();
const { promisePool } = require('../config/database');

// Thống kê
router.post('/', async (req, res) => {
  try {
    const { start_date, end_date } = req.body;
    
    if (!start_date || !end_date) {
      return res.status(400).json({ error: 'Thiếu thông tin: start_date, end_date' });
    }

    // Thống kê số lượng món ăn đã bán
    const [dishStats] = await promisePool.query(
      `SELECT 
        oi.dish_id,
        d.name as dish_name,
        d.category,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.subtotal) as total_revenue
       FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       JOIN invoices i ON o.id = i.order_id
       JOIN dishes d ON oi.dish_id = d.id
       WHERE oi.item_type = 'dish'
       AND DATE(i.payment_date) BETWEEN ? AND ?
       GROUP BY oi.dish_id, d.name, d.category
       ORDER BY total_quantity DESC`,
      [start_date, end_date]
    );

    // Thống kê combo đã bán
    const [comboStats] = await promisePool.query(
      `SELECT 
        oi.combo_id,
        c.name as combo_name,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.subtotal) as total_revenue
       FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       JOIN invoices i ON o.id = i.order_id
       JOIN combos c ON oi.combo_id = c.id
       WHERE oi.item_type = 'combo'
       AND DATE(i.payment_date) BETWEEN ? AND ?
       GROUP BY oi.combo_id, c.name
       ORDER BY total_quantity DESC`,
      [start_date, end_date]
    );

    // Thống kê số lượng khách hàng
    const [customerStats] = await promisePool.query(
      `SELECT COUNT(DISTINCT i.customer_id) as total_customers
       FROM invoices i
       WHERE DATE(i.payment_date) BETWEEN ? AND ?
       AND i.customer_id IS NOT NULL`,
      [start_date, end_date]
    );

    // Thống kê lợi nhuận
    const [profitStats] = await promisePool.query(
      `SELECT 
        SUM(i.total_amount) as total_revenue,
        COUNT(i.id) as total_invoices
       FROM invoices i
       WHERE DATE(i.payment_date) BETWEEN ? AND ?`,
      [start_date, end_date]
    );

    res.json({
      dish_statistics: dishStats,
      combo_statistics: comboStats,
      customer_count: customerStats[0]?.total_customers || 0,
      total_revenue: profitStats[0]?.total_revenue || 0,
      total_invoices: profitStats[0]?.total_invoices || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

