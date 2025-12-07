import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminOrders, getOrderDetail, updateOrderStatus } from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatMoney } from '../../utils/formatMoney';
import './Admin.css';

const ManageOrders = () => {
  const dispatch = useDispatch();
  const { orders, ordersPagination, selectedOrder, loading } = useSelector(state => state.admin);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    dispatch(getAdminOrders({ page, limit: 20, status, start_date: startDate, end_date: endDate }));
  }, [dispatch, page, status, startDate, endDate]);

  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [status, startDate, endDate]);

  const handleViewDetail = async (id) => {
    await dispatch(getOrderDetail(id));
    setShowDetailModal(true);
  };

  const handleUpdateStatus = async (id, newStatus) => {
    if (window.confirm(`Bạn có chắc muốn cập nhật trạng thái đơn hàng này?`)) {
      await dispatch(updateOrderStatus({ id, status: newStatus }));
      dispatch(getAdminOrders({ page, limit: 20, status, start_date: startDate, end_date: endDate }));
    }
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

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      pending: 'preparing',
      preparing: 'ready',
      ready: 'served',
    };
    return statusFlow[currentStatus];
  };

  return (
    <div className="container">
      <h1>Quản lý đơn hàng</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Trạng thái:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Tất cả</option>
              <option value="pending">Chờ xác nhận</option>
              <option value="preparing">Đang chế biến</option>
              <option value="ready">Sẵn sàng</option>
              <option value="served">Đã phục vụ</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Từ ngày:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Đến ngày:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách đơn hàng..." />
      ) : (
        <div className="card">
          {orders.length === 0 ? (
            <p>Không tìm thấy đơn hàng nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Bàn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.table_code} - {order.table_name}</td>
                    <td>{order.customer_full_name || order.customer_username || order.customer_name || 'Khách vãng lai'}</td>
                    <td>{new Date(order.order_date).toLocaleString('vi-VN')}</td>
                    <td>
                      <span
                        style={{
                          padding: '8px 16px',
                          borderRadius: '6px',
                          backgroundColor: getStatusColor(order.status),
                          color: 'white',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          display: 'inline-block',
                          minWidth: '120px',
                          textAlign: 'center',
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
                        style={{ marginRight: '5px', marginBottom: '5px' }}
                      >
                        Chi tiết
                      </button>
                      {order.status !== 'served' && order.status !== 'cancelled' && getNextStatus(order.status) && (
                        <button
                          className="btn btn-success"
                          onClick={() => handleUpdateStatus(order.id, getNextStatus(order.status))}
                          style={{ marginRight: '5px', marginBottom: '5px' }}
                        >
                          {getNextStatus(order.status) === 'preparing' ? 'Xác nhận' : 
                           getNextStatus(order.status) === 'ready' ? 'Sẵn sàng' : 
                           getNextStatus(order.status) === 'served' ? 'Đã phục vụ' : ''}
                        </button>
                      )}
                      {order.status === 'pending' && (
                        <button
                          className="btn btn-danger"
                          onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                          style={{ marginBottom: '5px' }}
                        >
                          Hủy
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {ordersPagination && (
            <Pagination
              pagination={ordersPagination}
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
                <p><strong>Khách hàng:</strong> {selectedOrder.customer_full_name || selectedOrder.customer_username || selectedOrder.customer_name || 'Khách vãng lai'}</p>
                {selectedOrder.customer_phone && <p><strong>SĐT:</strong> {selectedOrder.customer_phone}</p>}
                <p><strong>Ngày đặt:</strong> {new Date(selectedOrder.order_date).toLocaleString('vi-VN')}</p>
                <p>
                  <strong>Trạng thái:</strong>{' '}
                  <span
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      backgroundColor: getStatusColor(selectedOrder.status),
                      color: 'white',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      display: 'inline-block',
                      minWidth: '120px',
                      textAlign: 'center',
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
              
              {selectedOrder.status !== 'served' && selectedOrder.status !== 'cancelled' && getNextStatus(selectedOrder.status) && (
                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  <button
                    className="btn btn-success"
                    onClick={async () => {
                      await handleUpdateStatus(selectedOrder.id, getNextStatus(selectedOrder.status));
                      setShowDetailModal(false);
                    }}
                  >
                    {getNextStatus(selectedOrder.status) === 'preparing' ? 'Xác nhận đơn hàng' : 
                     getNextStatus(selectedOrder.status) === 'ready' ? 'Đánh dấu sẵn sàng' : 
                     getNextStatus(selectedOrder.status) === 'served' ? 'Đánh dấu đã phục vụ' : ''}
                  </button>
                  {selectedOrder.status === 'pending' && (
                    <button
                      className="btn btn-danger"
                      onClick={async () => {
                        await handleUpdateStatus(selectedOrder.id, 'cancelled');
                        setShowDetailModal(false);
                      }}
                    >
                      Hủy đơn hàng
                    </button>
                  )}
                </div>
              )}
              
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailModal(false)}
                style={{ marginTop: '10px' }}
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

export default ManageOrders;

