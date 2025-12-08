const fs = require('fs');
const path = require('path');

const envContent = `# Fix for webpack-dev-server allowedHosts error
DANGEROUSLY_DISABLE_HOST_CHECK=true

# React app port (optional, defaults to 3000)
PORT=3000
`;

const envPath = path.join(__dirname, '.env');

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Đã tạo file .env thành công!');
  console.log('📝 File .env đã được tạo với cấu hình để khắc phục lỗi allowedHosts.');
} else {
  console.log('⚠️  File .env đã tồn tại. Không ghi đè.');
}

