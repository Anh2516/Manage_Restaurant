const bcrypt = require('bcryptjs');
const { promisePool } = require('../config/database');
require('dotenv').config();

async function createAdmin() {
  try {
    const username = 'admin1';
    const email = 'admin1@restaurant.com';
    const password = 'admin123';
    const full_name = 'Quản trị viên';
    const role = 'admin';

    // Kiểm tra user đã tồn tại chưa
    const [existing] = await promisePool.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existing.length > 0) {
      console.log('User admin đã tồn tại!');
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Tạo user
    const [result] = await promisePool.query(
      'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, full_name, role]
    );

    console.log('✅ Tạo user admin thành công!');
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log(`Email: ${email}`);
    console.log(`Role: ${role}`);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    process.exit();
  }
}

createAdmin();

