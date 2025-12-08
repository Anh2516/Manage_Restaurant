import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdminReservations,
} from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import './Admin.css';

const ManageReservations = () => {
  const dispatch = useDispatch();
  const { reservations, loading } = useSelector(state => state.admin);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  // Load ngay khi component mount hoặc khi filter thay đổi
  useEffect(() => {
    dispatch(getAdminReservations({ search, status }));
  }, [dispatch, search, status]);

  const getTableStatusLabel = (tableStatus) => {
    if (tableStatus === 'available') {
      return 'Trống';
    } else if (tableStatus === 'reserved' || tableStatus === 'occupied') {
      return 'Đã đặt';
    }
    return tableStatus || 'Trống';
  };

  const getTableStatusColor = (tableStatus) => {
    if (tableStatus === 'available') {
      return '#6c757d'; // Xám cho trống
    } else if (tableStatus === 'reserved' || tableStatus === 'occupied') {
      return '#28a745'; // Xanh lá cho đã đặt
    }
    return '#6c757d';
  };

  return (
    <div className="container">
      <h1>Quản lý đặt bàn</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Tìm kiếm (ID bàn, mã bàn, tên bàn hoặc tên khách):</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nhập ID, mã bàn hoặc tên khách..."
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Lọc theo trạng thái bàn:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: '100%', padding: '8px' }}
            >
              <option value="">Tất cả</option>
              <option value="available">Trống</option>
              <option value="occupied">Đã đặt (Đang sử dụng)</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách bàn..." />
      ) : (
        <div className="card">
          {reservations.length === 0 ? (
            <p>Không tìm thấy bàn nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã bàn</th>
                  <th>Tên bàn</th>
                  <th>Số lượng khách tối đa</th>
                  <th>Trạng thái bàn</th>
                  <th>Khách hàng</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((table) => (
                <tr key={table.id}>
                  <td>{table.table_code}</td>
                  <td>{table.table_name}</td>
                  <td>{table.max_capacity} người</td>
                  <td>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: getTableStatusColor(table.table_status),
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: '500',
                      }}
                    >
                      {getTableStatusLabel(table.table_status)}
                    </span>
                  </td>
                  <td>
                    {table.customer_name ? (
                      <>
                        {table.customer_name}
                        {table.customer_email && <br />}
                        {table.customer_email && <small style={{ color: '#666' }}>{table.customer_email}</small>}
                      </>
                    ) : (
                      <span style={{ color: '#999' }}>-</span>
                    )}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default ManageReservations;

