const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./config/database');

dotenv.config();

const app = express();

// Middleware
// Cấu hình CORS để cho phép truy cập từ mọi nguồn (bao gồm thiết bị di động trong cùng mạng)
app.use(cors({
  origin: true, // Cho phép tất cả origins
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (ảnh)
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tables', require('./routes/tables'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/dishes', require('./routes/dishes'));
app.use('/api/combos', require('./routes/combos'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/statistics', require('./routes/statistics'));
app.use('/api/inventory', require('./routes/inventory'));

// Admin routes (yêu cầu admin role)
app.use('/api/admin/dishes', require('./routes/admin/dishes'));
app.use('/api/admin/tables', require('./routes/admin/tables'));
app.use('/api/admin/customers', require('./routes/admin/customers'));
app.use('/api/admin/combos', require('./routes/admin/combos'));
app.use('/api/admin/reservations', require('./routes/admin/reservations'));
app.use('/api/admin/orders', require('./routes/admin/orders'));
app.use('/api/admin/invoices', require('./routes/admin/invoices'));
app.use('/api/admin/users', require('./routes/admin/users'));
app.use('/api/admin/dashboard', require('./routes/admin/dashboard'));

// User routes (chỉ cần đăng nhập)
app.use('/api/user/menu', require('./routes/user/menu'));
app.use('/api/user/tables', require('./routes/user/tables'));
app.use('/api/user/reservations', require('./routes/user/reservations'));
app.use('/api/user/orders', require('./routes/user/orders'));
app.use('/api/user/payments', require('./routes/user/payments'));

// Test database connection
db.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Database connected successfully');
    connection.release();
  }
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0'; // Listen on all network interfaces

app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`Server accessible from network on port ${PORT}`);
});

