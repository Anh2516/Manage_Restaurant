import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getStatistics } from '../store/slices/statisticsSlice';
import { formatMoney } from '../utils/formatMoney';
import './Statistics.css';

const Statistics = () => {
  const dispatch = useDispatch();
  const { data: statistics, loading } = useSelector(state => state.statistics);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleGetStatistics = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert('Vui lòng chọn khoảng thời gian');
      return;
    }
    await dispatch(getStatistics({ start_date: startDate, end_date: endDate }));
  };

  return (
    <div className="container">
      <h1>Thống kê</h1>

      <div className="card">
        <h2>Chọn khoảng thời gian thống kê</h2>
        <form onSubmit={handleGetStatistics}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Ngày bắt đầu:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Ngày kết thúc:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Thống kê'}
            </button>
          </div>
        </form>
      </div>

      {statistics && (
        <>
          <div className="card">
            <h2>Tổng quan</h2>
            <div className="stats-overview">
              <div className="stat-item">
                <div className="stat-label">Tổng doanh thu</div>
                <div className="stat-value">
                  {formatMoney(statistics.total_revenue)}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Số lượng khách hàng</div>
                <div className="stat-value">{statistics.customer_count}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Số hóa đơn</div>
                <div className="stat-value">{statistics.total_invoices}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Thống kê món ăn đã bán</h2>
            {statistics.dish_statistics && statistics.dish_statistics.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Mã món</th>
                    <th>Tên món</th>
                    <th>Loại</th>
                    <th>Số lượng đã bán</th>
                    <th>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {statistics.dish_statistics.map((item, index) => (
                    <tr key={item.dish_id}>
                      <td>{index + 1}</td>
                      <td>{item.dish_id}</td>
                      <td>{item.dish_name}</td>
                      <td>{item.category}</td>
                      <td>{item.total_quantity}</td>
                      <td>{formatMoney(item.total_revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Không có dữ liệu</p>
            )}
          </div>

          <div className="card">
            <h2>Thống kê combo đã bán</h2>
            {statistics.combo_statistics && statistics.combo_statistics.length > 0 ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Mã combo</th>
                    <th>Tên combo</th>
                    <th>Số lượng đã bán</th>
                    <th>Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {statistics.combo_statistics.map((item, index) => (
                    <tr key={item.combo_id}>
                      <td>{index + 1}</td>
                      <td>{item.combo_id}</td>
                      <td>{item.combo_name}</td>
                      <td>{item.total_quantity}</td>
                      <td>{formatMoney(item.total_revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Không có dữ liệu</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Statistics;

