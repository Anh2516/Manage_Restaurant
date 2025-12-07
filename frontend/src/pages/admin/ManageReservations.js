import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdminReservations,
  updateReservationStatus,
  deleteReservation,
} from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import './Admin.css';

const ManageReservations = () => {
  const dispatch = useDispatch();
  const { reservations, reservationsPagination, loading } = useSelector(state => state.admin);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');

  // Load ngay khi component mount hoặc khi filter/page thay đổi
  useEffect(() => {
    dispatch(getAdminReservations({ page, limit: 20, status, date }));
  }, [dispatch, page, status, date]);

  // Debounce filters - reset về trang 1 khi filter thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [status, date]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await dispatch(updateReservationStatus({ id, status: newStatus }));
      dispatch(getAdminReservations({ page, limit: 20, status, date }));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa đặt bàn này?')) {
      await dispatch(deleteReservation(id));
      dispatch(getAdminReservations({ page, limit: 20, status, date }));
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Chờ xác nhận',
      confirmed: 'Đã xác nhận',
      cancelled: 'Đã hủy',
      completed: 'Hoàn thành',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      confirmed: '#28a745',
      cancelled: '#dc3545',
      completed: '#17a2b8',
    };
    return colors[status] || '#6c757d';
  };

  return (
    <div className="container">
      <h1>Quản lý đặt bàn</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Lọc theo trạng thái:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Tất cả</option>
              <option value="pending">Chờ xác nhận</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="cancelled">Đã hủy</option>
              <option value="completed">Hoàn thành</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Lọc theo ngày:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách đặt bàn..." />
      ) : (
        <div className="card">
          {reservations.length === 0 ? (
            <p>Không tìm thấy đặt bàn nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mã bàn</th>
                  <th>Tên bàn</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th>Giờ đặt</th>
                  <th>Số khách</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{reservation.id}</td>
                  <td>{reservation.table_code}</td>
                  <td>{reservation.table_name}</td>
                  <td>
                    {reservation.customer_full_name || reservation.customer_username || reservation.customer_name || 'Khách vãng lai'}
                    {reservation.customer_email && <br />}
                    {reservation.customer_email && <small style={{ color: '#666' }}>{reservation.customer_email}</small>}
                  </td>
                  <td>{new Date(reservation.reservation_date).toLocaleDateString('vi-VN')}</td>
                  <td>{reservation.reservation_time}</td>
                  <td>{reservation.guest_count}</td>
                  <td>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: getStatusColor(reservation.status),
                        color: 'white',
                        fontSize: '12px',
                      }}
                    >
                      {getStatusLabel(reservation.status)}
                    </span>
                  </td>
                  <td>
                    <select
                      value={reservation.status}
                      onChange={(e) => handleUpdateStatus(reservation.id, e.target.value)}
                      style={{ marginRight: '5px', padding: '4px' }}
                    >
                      <option value="pending">Chờ xác nhận</option>
                      <option value="confirmed">Đã xác nhận</option>
                      <option value="cancelled">Đã hủy</option>
                      <option value="completed">Hoàn thành</option>
                    </select>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(reservation.id)}
                      style={{ marginTop: '5px' }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
          {reservationsPagination && (
            <Pagination
              pagination={reservationsPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ManageReservations;

