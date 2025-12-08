const fs = require('fs');
const path = require('path');
const os = require('os');

// Lấy IP local của máy
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Bỏ qua internal (localhost) và non-IPv4
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const localIP = getLocalIP();

// Đọc file .env hiện tại nếu có
const envPath = path.join(__dirname, '.env');
let envContent = '';
let needsUpdate = false;

if (fs.existsSync(envPath)) {
  const existingContent = fs.readFileSync(envPath, 'utf8');
  
  // Kiểm tra xem có chứa placeholder không
  if (existingContent.includes('YOUR_IP') || existingContent.includes('your_ip')) {
    console.log('⚠️  Phát hiện placeholder YOUR_IP trong file .env');
    needsUpdate = true;
    // Thay thế placeholder bằng localhost (mặc định cho máy tính)
    // Người dùng có thể thay bằng IP nếu cần truy cập từ thiết bị khác
    envContent = existingContent.replace(/YOUR_IP|your_ip/gi, 'localhost');
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Đã cập nhật file .env với localhost!');
    console.log('💡 Frontend sẽ tự động detect URL khi chạy từ thiết bị khác');
  } else {
    envContent = existingContent;
    console.log('✅ File .env đã tồn tại và hợp lệ.');
  }
} else {
  // Tạo file .env mới với localhost mặc định
  // Frontend sẽ tự động detect và sử dụng đúng URL
  envContent = `# API URL cho backend
# Để trống để frontend tự động detect (khuyến nghị)
# Hoặc set cụ thể:
# - localhost: REACT_APP_API_URL=http://localhost:5000/api (cho máy tính)
# - IP: REACT_APP_API_URL=http://${localIP}:5000/api (cho thiết bị khác)
# Nếu không set, frontend sẽ tự động:
# - Dùng localhost nếu chạy trên máy tính
# - Dùng IP của hostname nếu chạy từ thiết bị khác

# React app port (optional, defaults to 3000)
PORT=3000

# Fix for webpack-dev-server allowedHosts error
DANGEROUSLY_DISABLE_HOST_CHECK=true
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Đã tạo file .env thành công!');
  console.log('💡 Frontend sẽ tự động detect API URL dựa trên hostname');
  console.log(`💡 IP của máy: ${localIP} (dùng khi truy cập từ thiết bị khác)`);
  needsUpdate = true;
}

if (needsUpdate) {
  console.log('\n⚠️  QUAN TRỌNG: Bạn PHẢI khởi động lại frontend sau khi cập nhật .env!');
  console.log('   1. Dừng frontend (Ctrl+C)');
  console.log('   2. Chạy lại: npm start');
} else {
  // Kiểm tra nội dung hiện tại
  const match = envContent.match(/REACT_APP_API_URL=(.+)/);
  if (match) {
    const currentUrl = match[1].trim();
    console.log(`📝 API URL hiện tại: ${currentUrl}`);
    if (currentUrl.includes('localhost')) {
      console.log('💡 Đang sử dụng localhost (hoạt động trên máy tính)');
      console.log(`💡 Frontend sẽ tự động dùng IP (${localIP}) khi truy cập từ thiết bị khác`);
    }
  } else {
    console.log('💡 Không có REACT_APP_API_URL - Frontend sẽ tự động detect');
  }
  console.log(`💡 IP hiện tại của máy: ${localIP}`);
}

