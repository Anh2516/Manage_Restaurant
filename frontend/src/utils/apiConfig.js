// Utility để lấy API URL và Image URL
// Sử dụng environment variable hoặc fallback về localhost

// Lấy base URL cho API (không có /api ở cuối)
const getBaseURL = () => {
  const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
  // Loại bỏ /api ở cuối nếu có
  return apiUrl.replace(/\/api$/, '');
};

// Lấy API URL đầy đủ
export const getAPIURL = () => {
  return process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
};

// Lấy base URL cho images (không có /api)
export const getImageURL = (imagePath) => {
  if (!imagePath) return null;
  
  // Nếu đã là full URL (http:// hoặc https://), trả về nguyên
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Nếu là relative path, thêm base URL
  const baseURL = getBaseURL();
  return `${baseURL}${imagePath}`;
};

// Export base URL để sử dụng ở nơi khác nếu cần
export const BASE_URL = getBaseURL();

