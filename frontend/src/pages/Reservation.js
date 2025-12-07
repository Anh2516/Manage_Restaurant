import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchAvailableTables, getTableById, setSelectedTable, clearAvailableTables } from '../store/slices/tablesSlice';
import { searchCustomers, createCustomer, setSelectedCustomer, clearSearchResults } from '../store/slices/customersSlice';
import { createReservation } from '../store/slices/reservationsSlice';
import api from '../api/axios';
import './Reservation.css';

const Reservation = () => {
  const dispatch = useDispatch();
  const { availableTables, selectedTable, loading: tablesLoading } = useSelector(state => state.tables);
  const { searchResults: customerResults, selectedCustomer, loading: customersLoading } = useSelector(state => state.customers);
  const { loading: reservationLoading } = useSelector(state => state.reservations);

  const [step, setStep] = useState(1); // 1: Tìm bàn, 2: Chọn khách hàng, 3: Xác nhận
  const [searchData, setSearchData] = useState({ date: '', time: '', guest_count: '' });
  const [customerSearch, setCustomerSearch] = useState('');
  const [newCustomer, setNewCustomer] = useState({ code: '', name: '', phone: '', email: '', address: '' });
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);

  const handleSearchTables = async (e) => {
    e.preventDefault();
    if (!searchData.date || !searchData.time || !searchData.guest_count) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }
    await dispatch(searchAvailableTables(searchData));
  };

  const handleSelectTable = async (table) => {
    await dispatch(getTableById(table.id));
    dispatch(setSelectedTable(table));
    setStep(2);
  };

  const handleSearchCustomers = async (e) => {
    e.preventDefault();
    if (!customerSearch.trim()) {
      alert('Vui lòng nhập từ khóa tìm kiếm');
      return;
    }
    await dispatch(searchCustomers(customerSearch));
  };

  const handleSelectCustomer = (customer) => {
    dispatch(setSelectedCustomer(customer));
    setStep(3);
  };

  const handleCreateNewCustomer = async (e) => {
    e.preventDefault();
    if (!newCustomer.code || !newCustomer.name) {
      alert('Mã và tên khách hàng là bắt buộc');
      return;
    }
    try {
      const result = await dispatch(createCustomer(newCustomer));
      if (result.payload.id) {
        dispatch(setSelectedCustomer({ id: result.payload.id, ...newCustomer }));
        setShowNewCustomerForm(false);
        setStep(3);
      }
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleConfirmReservation = async () => {
    if (!selectedTable || !selectedCustomer) {
      alert('Vui lòng chọn đầy đủ thông tin');
      return;
    }

    const reservationData = {
      table_id: selectedTable.id,
      customer_id: selectedCustomer.id,
      reservation_date: searchData.date,
      reservation_time: searchData.time,
      guest_count: parseInt(searchData.guest_count),
    };

    try {
      await dispatch(createReservation(reservationData));
      alert('Đặt bàn thành công!');
      // Reset form
      setStep(1);
      setSearchData({ date: '', time: '', guest_count: '' });
      setCustomerSearch('');
      setNewCustomer({ code: '', name: '', phone: '', email: '', address: '' });
      dispatch(clearAvailableTables());
      dispatch(clearSearchResults());
      dispatch(setSelectedTable(null));
      dispatch(setSelectedCustomer(null));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="container">
      <h1>Đặt bàn</h1>

      {step === 1 && (
        <div className="card">
          <h2>Bước 1: Tìm bàn trống</h2>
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
            <button type="submit" className="btn btn-primary" disabled={tablesLoading}>
              {tablesLoading ? 'Đang tìm...' : 'Tìm kiếm'}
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

      {step === 2 && (
        <div className="card">
          <h2>Bước 2: Chọn khách hàng</h2>
          <div className="selected-table-info">
            <p><strong>Bàn đã chọn:</strong> {selectedTable?.code} - {selectedTable?.name}</p>
            <p><strong>Ngày:</strong> {searchData.date} <strong>Giờ:</strong> {searchData.time}</p>
          </div>

          <form onSubmit={handleSearchCustomers} style={{ marginBottom: '20px' }}>
            <div className="form-group">
              <label>Tìm kiếm khách hàng (tên, số điện thoại, email):</label>
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Nhập từ khóa tìm kiếm..."
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={customersLoading}>
              {customersLoading ? 'Đang tìm...' : 'Tìm kiếm'}
            </button>
          </form>

          {!showNewCustomerForm ? (
            <>
              {customerResults.length > 0 && (
                <div className="results-section">
                  <h3>Kết quả tìm kiếm:</h3>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Mã</th>
                        <th>Tên</th>
                        <th>Số điện thoại</th>
                        <th>Email</th>
                        <th>Địa chỉ</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customerResults.map((customer) => (
                        <tr key={customer.id} onClick={() => handleSelectCustomer(customer)}>
                          <td>{customer.code}</td>
                          <td>{customer.name}</td>
                          <td>{customer.phone || '-'}</td>
                          <td>{customer.email || '-'}</td>
                          <td>{customer.address || '-'}</td>
                          <td>
                            <button className="btn btn-success">Chọn</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                className="btn btn-secondary"
                onClick={() => setShowNewCustomerForm(true)}
                style={{ marginTop: '20px' }}
              >
                Thêm khách hàng mới
              </button>
            </>
          ) : (
            <div className="card">
              <h3>Thông tin khách hàng mới</h3>
              <form onSubmit={handleCreateNewCustomer}>
                <div className="form-group">
                  <label>Mã khách hàng *:</label>
                  <input
                    type="text"
                    value={newCustomer.code}
                    onChange={(e) => setNewCustomer({ ...newCustomer, code: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Tên khách hàng *:</label>
                  <input
                    type="text"
                    value={newCustomer.name}
                    onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Số điện thoại:</label>
                  <input
                    type="text"
                    value={newCustomer.phone}
                    onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email:</label>
                  <input
                    type="email"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Địa chỉ:</label>
                  <textarea
                    value={newCustomer.address}
                    onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                    rows="3"
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-success">Tạo khách hàng</button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowNewCustomerForm(false)}
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          )}

          <button
            className="btn btn-secondary"
            onClick={() => setStep(1)}
            style={{ marginTop: '20px' }}
          >
            Quay lại
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h2>Bước 3: Xác nhận đặt bàn</h2>
          <div className="confirmation-section">
            <h3>Thông tin bàn:</h3>
            <p><strong>Mã bàn:</strong> {selectedTable?.code}</p>
            <p><strong>Tên bàn:</strong> {selectedTable?.name}</p>
            <p><strong>Số khách tối đa:</strong> {selectedTable?.max_capacity}</p>
            <p><strong>Mô tả:</strong> {selectedTable?.description || '-'}</p>

            <h3>Thông tin khách hàng:</h3>
            <p><strong>Mã:</strong> {selectedCustomer?.code}</p>
            <p><strong>Tên:</strong> {selectedCustomer?.name}</p>
            <p><strong>Số điện thoại:</strong> {selectedCustomer?.phone || '-'}</p>
            <p><strong>Email:</strong> {selectedCustomer?.email || '-'}</p>
            <p><strong>Địa chỉ:</strong> {selectedCustomer?.address || '-'}</p>

            <h3>Thông tin đặt bàn:</h3>
            <p><strong>Ngày:</strong> {searchData.date}</p>
            <p><strong>Giờ:</strong> {searchData.time}</p>
            <p><strong>Số lượng khách:</strong> {searchData.guest_count}</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button
              className="btn btn-success"
              onClick={handleConfirmReservation}
              disabled={reservationLoading}
            >
              {reservationLoading ? 'Đang xử lý...' : 'Xác nhận đặt bàn'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setStep(2)}
            >
              Quay lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reservation;

