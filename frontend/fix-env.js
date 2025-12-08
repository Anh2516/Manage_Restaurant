// Script nhanh để sửa file .env nếu có placeholder
const fs = require('fs');
const path = require('path');
const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const envPath = path.join(__dirname, '.env');

if (!fs.existsSync(envPath)) {
  console.log('❌ File .env không tồn tại!');
  console.log('💡 Chạy: npm run setup-env');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');

// Kiểm tra và sửa placeholder
if (envContent.includes('YOUR_IP') || envContent.includes('your_ip')) {
  // Thay bằng localhost (frontend sẽ tự động detect khi cần)
  const fixedContent = envContent.replace(/YOUR_IP|your_ip/gi, 'localhost');
  fs.writeFileSync(envPath, fixedContent);
  console.log('✅ Đã sửa file .env!');
  console.log('📝 Đã thay YOUR_IP bằng: localhost');
  console.log('💡 Frontend sẽ tự động detect và sử dụng đúng URL');
  console.log('\n⚠️  QUAN TRỌNG: Khởi động lại frontend ngay!');
  console.log('   1. Dừng frontend (Ctrl+C)');
  console.log('   2. Chạy lại: npm start');
} else {
  console.log('✅ File .env không có placeholder, đã OK!');
  const match = envContent.match(/REACT_APP_API_URL=(.+)/);
  if (match) {
    const url = match[1].trim();
    console.log(`📝 API URL hiện tại: ${url}`);
    if (url.includes('localhost')) {
      console.log('💡 Đang dùng localhost - Frontend sẽ tự động detect khi cần');
    }
  } else {
    console.log('💡 Không có REACT_APP_API_URL - Frontend sẽ tự động detect (OK!)');
  }
}

