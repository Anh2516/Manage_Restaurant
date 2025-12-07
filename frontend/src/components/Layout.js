import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { selectCartItemCount } from '../store/slices/cartSlice';
import './Layout.css';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const cartItemCount = useSelector(selectCartItemCount);

  // Menu dựa trên role
  const getMenuItems = () => {
    const isAdmin = user && (user.role === 'admin' || user.role === 'manager');
    
    if (isAdmin) {
      return [
        { path: '/admin/restaurant-status', label: 'Trạng thái nhà hàng' },
        { path: '/admin/users', label: 'Quản lý người dùng' },
        { path: '/admin/reservations', label: 'Quản lý đặt bàn' },
        { path: '/admin/orders', label: 'Quản lý đơn hàng' },
        { path: '/admin/invoices', label: 'Quản lý hóa đơn' },
        { path: '/statistics', label: 'Thống kê' },
      ];
    } else {
      // User có thể đặt bàn, đặt món, thanh toán
      return [
        { path: '/', label: 'Trang chủ' },
        { path: '/menu', label: 'Xem menu' },
        { path: '/user/cart', label: 'Giỏ hàng', badge: cartItemCount },
        { path: '/user/reservation', label: 'Đặt bàn' },
        { path: '/user/order-history', label: 'Lịch sử đặt hàng' },
        { path: '/user/payment', label: 'Thanh toán' },
      ];
    }
  };

  const menuItems = getMenuItems();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: 'Quản trị viên',
      manager: 'Quản lý',
      staff: 'Nhân viên',
    };
    return roles[role] || role;
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-container">
          <div className="kfc-logo">
            <span className="kfc-text">KFC</span>
          </div>
          <ul className="nav-menu">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={location.pathname === item.path ? 'active' : ''}
                  style={{ position: 'relative' }}
                >
                  {item.label}
                  {item.badge > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-8px',
                      right: '-8px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      borderRadius: '50%',
                      width: '20px',
                      height: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <div className="user-info">
            {user && (
              <>
                <span className="user-name">
                  {user.full_name || user.username} ({getRoleLabel(user.role)})
                </span>
                <button className="btn-logout" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;

