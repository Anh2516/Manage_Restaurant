import axios from 'axios';

// Hàm tự động detect API URL
const getAPIURL = () => {
  // Ưu tiên 1: Environment variable (nếu được set)
  let apiUrl = process.env.REACT_APP_API_URL;
  
  // Kiểm tra và sửa nếu có placeholder
  if (apiUrl && (apiUrl.includes('YOUR_IP') || apiUrl.includes('your_ip'))) {
    console.warn('⚠️ WARNING: API_URL chứa placeholder YOUR_IP! Đang sử dụng localhost...');
    apiUrl = null; // Reset để dùng auto-detect
  }
  
  // Nếu không có env variable hoặc có placeholder, tự động detect
  if (!apiUrl) {
    // Nếu đang chạy trên localhost (máy tính), dùng localhost
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      apiUrl = 'http://localhost:5000/api';
    } else {
      // Nếu chạy từ thiết bị khác, lấy hostname hiện tại và thay port
      const hostname = window.location.hostname;
      apiUrl = `http://${hostname}:5000/api`;
    }
  }
  
  return apiUrl;
};

const API_URL = getAPIURL();

// Log API URL để debug (chỉ trong development)
if (process.env.NODE_ENV === 'development') {
  console.log('🔗 API URL:', API_URL);
  console.log('🌐 Environment:', {
    REACT_APP_API_URL: process.env.REACT_APP_API_URL,
    NODE_ENV: process.env.NODE_ENV
  });
  
  if (API_URL.includes('localhost')) {
    console.log('💡 Đang sử dụng localhost. Nếu cần truy cập từ thiết bị khác, chạy: npm run setup-env');
  }
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Thêm token vào headers nếu có
const token = localStorage.getItem('token');
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

// Interceptor để thêm token vào mọi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor để xử lý lỗi và logging
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log lỗi để debug
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ API Error:', {
        message: error.message,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        fullURL: error.config?.baseURL + error.config?.url,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    
    // Xử lý lỗi network
    if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
      console.error('🌐 Network Error: Không thể kết nối đến server');
      console.error('💡 Kiểm tra:');
      console.error('   1. Backend có đang chạy không?');
      console.error('   2. API URL có đúng không?', API_URL);
      console.error('   3. Firewall có chặn không?');
    }
    
    return Promise.reject(error);
  }
);

export default api;

