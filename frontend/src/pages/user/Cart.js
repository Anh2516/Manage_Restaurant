import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { removeFromCart, updateQuantity, clearCart, selectCartItems, selectCartTotal } from '../../store/slices/cartSlice';
import { getUserTables, createUserOrder, getMyOrders } from '../../store/slices/userSlice';
import { formatMoney } from '../../utils/formatMoney';
import { getImageURL } from '../../utils/apiConfig';
import './UserPages.css';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);
  const { tables, loading } = useSelector(state => state.user);

  const [selectedTableId, setSelectedTableId] = useState('');
  const [hasSelectedTableFromReservation, setHasSelectedTableFromReservation] = useState(false);

  useEffect(() => {
    dispatch(getUserTables());
    // Tự động chọn bàn từ localStorage nếu có (từ đặt bàn)
    const savedTableId = localStorage.getItem('selectedTableId');
    if (savedTableId) {
      setSelectedTableId(savedTableId);
      setHasSelectedTableFromReservation(true);
    }
  }, [dispatch]);

  const handleRemoveItem = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleUpdateQuantity = (id, quantity) => {
    dispatch(updateQuantity({ id, quantity: parseInt(quantity) || 1 }));
  };

  const handleConfirmOrder = async () => {
    if (!selectedTableId) {
      alert('Vui lòng đặt bàn');
      navigate('/user/reservation');
      return;
    }
    if (cartItems.length === 0) {
      alert('Giỏ hàng trống');
      return;
    }

    const orderData = {
      table_id: parseInt(selectedTableId),
      items: cartItems.map(item => ({
        item_id: item.item_id,
        item_type: item.item_type,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
      })),
    };

    try {
      await dispatch(createUserOrder(orderData));
      // Giữ lại table_id trong localStorage để dùng ở trang thanh toán
      // Refresh danh sách đơn hàng để hiển thị đơn hàng mới trong lịch sử
      await dispatch(getMyOrders({ page: 1, limit: 20, status: '' }));
      alert('Đặt món thành công!');
      dispatch(clearCart());
      navigate('/user/payment');
    } catch (error) {
      alert('Lỗi: ' + (error.message || 'Không thể đặt món'));
    }
  };

  return (
    <div className="container">
      <h1>Giỏ hàng</h1>

      {cartItems.length === 0 ? (
        <div className="card">
          <p>Giỏ hàng trống. Hãy thêm món ăn từ menu!</p>
          <button className="btn btn-primary" onClick={() => navigate('/menu')}>
            Xem menu
          </button>
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="form-group">
              <label>Bàn đã chọn *:</label>
              {hasSelectedTableFromReservation ? (
                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#d4edda', 
                  border: '2px solid #28a745', 
                  borderRadius: '4px',
                  fontSize: '16px'
                }}>
                  <strong>Bàn của bạn:</strong> {localStorage.getItem('selectedTableCode')} - {localStorage.getItem('selectedTableName')}
                </div>
              ) : (
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  required
                >
                  <option value="">-- Chọn bàn --</option>
                  {tables
                    .filter(table => {
                      // Chỉ hiển thị bàn có status = 'available' hoặc bàn của người dùng hiện tại
                      const savedTableId = localStorage.getItem('selectedTableId');
                      const isMyTable = savedTableId && table.id.toString() === savedTableId;
                      return table.status === 'available' || isMyTable;
                    })
                    .map(table => (
                      <option key={table.id} value={table.id}>
                        {table.code} - {table.name}
                        {table.status !== 'available' && table.id.toString() !== localStorage.getItem('selectedTableId') ? ' (Đang sử dụng)' : ''}
                      </option>
                    ))}
                </select>
              )}
            </div>
          </div>

          <div className="card">
            <h2>Danh sách món đã chọn</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Tên món</th>
                  <th>Đơn giá</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      {item.image_url ? (
                        <img
                          src={getImageURL(item.image_url)}
                          alt={item.item_name}
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div style={{ width: '60px', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '10px', color: '#999' }}>No img</span>
                        </div>
                      )}
                    </td>
                    <td>{item.item_name}</td>
                    <td>{formatMoney(item.unit_price)}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateQuantity(item.id, e.target.value)}
                        style={{ width: '60px', textAlign: 'center' }}
                      />
                    </td>
                    <td>{formatMoney(item.subtotal)}</td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleRemoveItem(item.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '18px' }}>
                    Tổng cộng:
                  </td>
                  <td style={{ fontWeight: 'bold', fontSize: '18px', color: '#667eea' }}>
                    {formatMoney(cartTotal)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/menu')}
              >
                Tiếp tục mua sắm
              </button>
              <button
                className="btn btn-success"
                onClick={handleConfirmOrder}
                disabled={loading || !selectedTableId}
                style={{ minWidth: '150px' }}
              >
                {loading ? 'Đang xử lý...' : 'Xác nhận đặt món'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;

