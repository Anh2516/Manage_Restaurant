import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  searchAvailableTables,
  createReservation,
  clearAvailableTables,
} from '../../store/slices/userSlice';
import './UserPages.css';

const UserReservation = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { availableTables, loading } = useSelector(state => state.user);

  const [searchData, setSearchData] = useState({ date: '', time: '', guest_count: '' });
  const [selectedTable, setSelectedTable] = useState(null);
  const [step, setStep] = useState(1); // 1: Tìm bàn, 2: Xác nhận

  const handleSearchTables = async (e) => {
    e.preventDefault();
    if (!searchData.date || !searchData.time || !searchData.guest_count) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }
    await dispatch(searchAvailableTables(searchData));
  };

  const handleSelectTable = (table) => {
    setSelectedTable(table);
    setStep(2);
  };

  const handleConfirmReservation = async () => {
    if (!selectedTable) {
      alert('Vui lòng chọn bàn');
      return;
    }

    const reservationData = {
      table_id: selectedTable.id,
      reservation_date: searchData.date,
      reservation_time: searchData.time,
      guest_count: parseInt(searchData.guest_count),
    };

    try {
      await dispatch(createReservation(reservationData));
      // Lưu table_id vào localStorage để tự động chọn ở các trang khác
      localStorage.setItem('selectedTableId', selectedTable.id.toString());
      localStorage.setItem('selectedTableCode', selectedTable.code);
      localStorage.setItem('selectedTableName', selectedTable.name);
      alert('Đặt bàn thành công! Chuyển đến menu để gọi món...');
      // Reset form
      setStep(1);
      setSearchData({ date: '', time: '', guest_count: '' });
      setSelectedTable(null);
      dispatch(clearAvailableTables());
      // Chuyển đến menu
      navigate('/menu');
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="container">
      <h1>Đặt bàn</h1>

      {step === 1 && (
        <div className="card">
          <h2>Tìm bàn trống</h2>
          <form onSubmit={handleSearchTables}>
            <div className="form-group">
              <label>Ngày đặt:</label>
              <input
                type="date"
                value={searchData.date}
                onChange={(e) => setSearchData({ ...searchData, date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Giờ đặt:</label>
              <input
                type="time"
                value={searchData.time}
                onChange={(e) => setSearchData({ ...searchData, time: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Số lượng khách:</label>
              <input
                type="number"
                min="1"
                value={searchData.guest_count}
                onChange={(e) => setSearchData({ ...searchData, guest_count: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang tìm...' : 'Tìm kiếm'}
            </button>
          </form>

          {availableTables.length > 0 && (
            <div className="results-section">
              <h3>Danh sách bàn trống:</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã bàn</th>
                    <th>Tên bàn</th>
                    <th>Số khách tối đa</th>
                    <th>Mô tả</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {availableTables.map((table) => (
                    <tr key={table.id}>
                      <td>{table.code}</td>
                      <td>{table.name}</td>
                      <td>{table.max_capacity}</td>
                      <td>{table.description || '-'}</td>
                      <td>
                        <button
                          className="btn btn-success"
                          onClick={() => handleSelectTable(table)}
                        >
                          Chọn
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {step === 2 && selectedTable && (
        <div className="card">
          <h2>Xác nhận đặt bàn</h2>
          <div className="confirmation-section">
            <h3>Thông tin bàn:</h3>
            <p><strong>Mã bàn:</strong> {selectedTable.code}</p>
            <p><strong>Tên bàn:</strong> {selectedTable.name}</p>
            <p><strong>Số khách tối đa:</strong> {selectedTable.max_capacity}</p>
            <p><strong>Mô tả:</strong> {selectedTable.description || '-'}</p>

            <h3>Thông tin đặt bàn:</h3>
            <p><strong>Ngày:</strong> {searchData.date}</p>
            <p><strong>Giờ:</strong> {searchData.time}</p>
            <p><strong>Số lượng khách:</strong> {searchData.guest_count}</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              className="btn btn-success"
              onClick={handleConfirmReservation}
              disabled={loading}
            >
              {loading ? 'Đang xử lý...' : 'Xác nhận đặt bàn'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setStep(1);
                setSelectedTable(null);
              }}
            >
              Quay lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserReservation;

