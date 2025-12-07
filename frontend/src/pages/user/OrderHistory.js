import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { getMyOrders, getMyOrderDetail } from '../../store/slices/userSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatMoney } from '../../utils/formatMoney';
import './UserPages.css';

const OrderHistory = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { myOrders, myOrdersPagination, selectedOrder, loading } = useSelector(state => state.user);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    dispatch(getMyOrders({ page, limit: 20, status }));
  }, [dispatch, page, status]);

  // Refresh khi navigate đến trang này (để hiển thị đơn hàng mới sau khi đặt)
  // Chỉ refresh nếu đang ở trang đầu tiên và không có filter
  useEffect(() => {
    if (location.pathname === '/user/order-history' && page === 1 && status === '') {
      dispatch(getMyOrders({ page: 1, limit: 20, status: '' }));
    }
  }, [location.pathname, dispatch, page, status]);

  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [status]);

  const handleViewDetail = async (id) => {
    await dispatch(getMyOrderDetail(id));
    setShowDetailModal(true);
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Chờ xác nhận',
      preparing: 'Đang chế biến',
      ready: 'Sẵn sàng',
      served: 'Đã phục vụ',
      cancelled: 'Đã hủy',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      preparing: '#17a2b8',
      ready: '#28a745',
      served: '#6c757d',
      cancelled: '#dc3545',
    };
    return colors[status] || '#6c757d';
  };

  return (
    <div className="container">
      <h1>Lịch sử đặt hàng</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Lọc theo trạng thái:</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">Tất cả</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="preparing">Đang chế biến</option>
            <option value="ready">Sẵn sàng</option>
            <option value="served">Đã phục vụ</option>
            <option value="cancelled">Đã hủy</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải lịch sử đặt hàng..." />
      ) : (
        <div className="card">
          {myOrders.length === 0 ? (
            <p>Bạn chưa có đơn hàng nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Bàn</th>
                  <th>Ngày đặt</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {myOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.table_code} - {order.table_name}</td>
                    <td>{new Date(order.order_date).toLocaleString('vi-VN')}</td>
                    <td>
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: getStatusColor(order.status),
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </td>
                    <td>{formatMoney(order.total_amount)}</td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleViewDetail(order.id)}
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {myOrdersPagination && (
            <Pagination
              pagination={myOrdersPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showDetailModal && selectedOrder && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2>Chi tiết đơn hàng #{selectedOrder.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailModal(false)}>×</button>
            </div>
            <div className="order-detail">
              <div style={{ marginBottom: '20px' }}>
                <p><strong>Bàn:</strong> {selectedOrder.table_code} - {selectedOrder.table_name}</p>
                <p><strong>Ngày đặt:</strong> {new Date(selectedOrder.order_date).toLocaleString('vi-VN')}</p>
                <p>
                  <strong>Trạng thái:</strong>{' '}
                  <span
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      backgroundColor: getStatusColor(selectedOrder.status),
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: 'bold',
                    }}
                  >
                    {getStatusLabel(selectedOrder.status)}
                  </span>
                </p>
              </div>
              
              <h3 style={{ marginTop: '20px' }}>Chi tiết món ăn:</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Ảnh</th>
                    <th>Tên món</th>
                    <th>Đơn giá</th>
                    <th>Số lượng</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items?.map((item, index) => (
                    <tr key={item.id || index}>
                      <td>{index + 1}</td>
                      <td>
                        {item.item_image ? (
                          <img
                            src={item.item_image.startsWith('http://') || item.item_image.startsWith('https://') 
                              ? item.item_image 
                              : `http://localhost:5000${item.item_image}`}
                            alt={item.item_name}
                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <div style={{ width: '50px', height: '50px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}></div>
                        )}
                      </td>
                      <td>{item.item_name}</td>
                      <td>{formatMoney(item.unit_price)}</td>
                      <td>{item.quantity}</td>
                      <td>{formatMoney(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'right', fontWeight: 'bold' }}>TỔNG CỘNG:</td>
                    <td style={{ fontWeight: 'bold', fontSize: '18px' }}>
                      {formatMoney(selectedOrder.total_amount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailModal(false)}
                style={{ marginTop: '20px' }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;

