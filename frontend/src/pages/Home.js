import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './Home.css';

const Home = () => {
  const { user } = useSelector(state => state.auth);
  const isAdmin = user && (user.role === 'admin' || user.role === 'manager');

  return (
    <div className="home-container">
      <div className="welcome-section">
        <h1>Chào mừng đến hệ thống quản lý nhà hàng</h1>
        <p>Xin chào, {user?.full_name || user?.username}!</p>
        {isAdmin ? (
          <p>Bạn đang đăng nhập với quyền quản trị</p>
        ) : (
          <p>Bạn có thể xem menu và đặt bàn</p>
        )}
      </div>
      
      {isAdmin ? (
        <div className="features-grid">
          <Link to="/admin/dishes" className="feature-card">
            <div className="feature-icon">🍽️</div>
            <h3>Quản lý món ăn</h3>
            <p>Thêm, sửa, xóa món ăn</p>
          </Link>
          
          <Link to="/admin/tables" className="feature-card">
            <div className="feature-icon">🪑</div>
            <h3>Quản lý bàn</h3>
            <p>Quản lý thông tin bàn</p>
          </Link>
          
          <Link to="/admin/customers" className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Quản lý khách hàng</h3>
            <p>Xem danh sách khách hàng</p>
          </Link>
          
          <Link to="/admin/combos" className="feature-card">
            <div className="feature-icon">🍱</div>
            <h3>Quản lý combo</h3>
            <p>Thêm, sửa combo món ăn</p>
          </Link>
          
          <Link to="/admin/restaurant-status" className="feature-card">
            <div className="feature-icon">🏢</div>
            <h3>Trạng thái nhà hàng</h3>
            <p>Quản lý món ăn, bàn, khách hàng, combo</p>
          </Link>
          
          <Link to="/admin/users" className="feature-card">
            <div className="feature-icon">👤</div>
            <h3>Quản lý người dùng</h3>
            <p>Quản lý tài khoản người dùng</p>
          </Link>
          
          <Link to="/admin/reservations" className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Quản lý đặt bàn</h3>
            <p>Xem và quản lý tất cả đặt bàn</p>
          </Link>
          
          <Link to="/admin/orders" className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Quản lý đơn hàng</h3>
            <p>Xem và quản lý đơn hàng</p>
          </Link>
          
          <Link to="/admin/invoices" className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Quản lý hóa đơn</h3>
            <p>Xem và quản lý hóa đơn thanh toán</p>
          </Link>
          
          <Link to="/statistics" className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Thống kê</h3>
            <p>Xem báo cáo doanh thu và bán hàng</p>
          </Link>
        </div>
      ) : (
        <div className="features-grid">
          <Link to="/menu" className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Xem menu</h3>
            <p>Xem danh sách món ăn và combo</p>
          </Link>
          
          <Link to="/user/reservation" className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Đặt bàn</h3>
            <p>Đặt bàn cho bữa ăn của bạn</p>
          </Link>
          
          <Link to="/user/payment" className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Thanh toán</h3>
            <p>Thanh toán và in hóa đơn</p>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Home;

