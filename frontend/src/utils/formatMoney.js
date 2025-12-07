/**
 * Format số tiền theo định dạng Việt Nam
 * @param {number|string} amount - Số tiền cần format
 * @returns {string} - Số tiền đã được format (ví dụ: "1.000.000 đ")
 */
export const formatMoney = (amount) => {
  if (amount === null || amount === undefined || amount === '') {
    return '0 đ';
  }
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  if (isNaN(numAmount)) {
    return '0 đ';
  }
  return `${numAmount.toLocaleString('vi-VN')} đ`;
};

/**
 * Format số tiền không có đơn vị "đ"
 * @param {number|string} amount - Số tiền cần format
 * @returns {string} - Số tiền đã được format (ví dụ: "1.000.000")
 */
export const formatMoneyNumber = (amount) => {
  if (amount === null || amount === undefined || amount === '') {
    return '0';
  }
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
  if (isNaN(numAmount)) {
    return '0';
  }
  return numAmount.toLocaleString('vi-VN');
};

