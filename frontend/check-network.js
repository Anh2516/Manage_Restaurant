// Script để kiểm tra cấu hình network
const fs = require('fs');
const path = require('path');
const os = require('os');

console.log('🔍 Kiểm tra cấu hình network...\n');

// Kiểm tra file .env
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✅ File .env tồn tại');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  if (envContent.includes('REACT_APP_API_URL')) {
    const match = envContent.match(/REACT_APP_API_URL=(.+)/);
    if (match) {
      const apiUrl = match[1].trim();
      console.log(`📝 API URL: ${apiUrl}`);
      
      if (apiUrl.includes('localhost')) {
        console.log('⚠️  WARNING: API URL đang sử dụng localhost!');
        console.log('   Điều này sẽ không hoạt động từ thiết bị khác.');
        console.log('   Hãy chạy: npm run setup-env');
      } else if (apiUrl.includes('192.168.') || apiUrl.includes('10.') || apiUrl.includes('172.')) {
        console.log('✅ API URL sử dụng IP nội bộ - OK cho truy cập từ mạng');
      }
    }
  } else {
    console.log('⚠️  WARNING: Không tìm thấy REACT_APP_API_URL trong .env');
  }
} else {
  console.log('❌ File .env không tồn tại!');
  console.log('   Hãy chạy: npm run setup-env');
}

// Lấy IP của máy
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

const localIP = getLocalIP();
console.log(`\n🌐 IP của máy: ${localIP}`);

// Hướng dẫn
console.log('\n📋 Hướng dẫn:');
console.log('1. Đảm bảo backend đang chạy: cd backend && npm run dev');
console.log(`2. Trên thiết bị khác, truy cập: http://${localIP}:3000`);
console.log(`3. Backend API sẽ ở: http://${localIP}:5000/api`);
console.log('4. Nếu vẫn không được, kiểm tra Firewall và đảm bảo cả 2 thiết bị trong cùng WiFi');

