const bcrypt = require('bcryptjs');

// Script để tạo password hash cho user admin
// Chạy: node database/create_admin_user.js

const password = 'admin123';
bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error hashing password:', err);
    return;
  }
  console.log('Password hash for "admin123":');
  console.log(hash);
  console.log('\nSQL để insert user admin:');
  console.log(`INSERT INTO users (username, email, password, full_name, role) VALUES ('admin', 'admin@restaurant.com', '${hash}', 'Quản trị viên', 'admin');`);
});

