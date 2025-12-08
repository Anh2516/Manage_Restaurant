import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser } from './store/slices/authSlice';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminRoute';
import Home from './pages/Home';
import HomeRedirect from './components/HomeRedirect';
import Login from './pages/Login';
import Register from './pages/Register';
import Reservation from './pages/Reservation';
import Order from './pages/Order';
import Payment from './pages/Payment';
import Statistics from './pages/Statistics';
import Import from './pages/Import';
import RestaurantStatus from './pages/admin/RestaurantStatus';
import ManageUsers from './pages/admin/ManageUsers';
import ManageReservations from './pages/admin/ManageReservations';
import ManageOrders from './pages/admin/ManageOrders';
import ManageInvoices from './pages/admin/ManageInvoices';
import Menu from './pages/user/Menu';
import UserReservation from './pages/user/UserReservation';
import UserOrder from './pages/user/UserOrder';
import Cart from './pages/user/Cart';
import UserPayment from './pages/user/UserPayment';
import OrderHistory from './pages/user/OrderHistory';

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector(state => state.auth);

  useEffect(() => {
    // Kiểm tra token khi app load
    if (token) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, token]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/home" element={<Home />} />
                {/* Admin routes - chỉ admin/manager mới truy cập được */}
                <Route
                  path="/admin/restaurant-status"
                  element={
                    <AdminProtectedRoute>
                      <RestaurantStatus />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <AdminProtectedRoute>
                      <ManageUsers />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reservations"
                  element={
                    <AdminProtectedRoute>
                      <ManageReservations />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <AdminProtectedRoute>
                      <ManageOrders />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="/admin/invoices"
                  element={
                    <AdminProtectedRoute>
                      <ManageInvoices />
                    </AdminProtectedRoute>
                  }
                />
                {/* Staff/Admin routes - chỉ admin/manager/staff mới truy cập được */}
                <Route path="/reservation" element={<Reservation />} />
                <Route path="/order" element={<Order />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/statistics" element={<Statistics />} />
                <Route path="/import" element={<Import />} />
                {/* User routes - tất cả user đã đăng nhập đều truy cập được */}
                <Route path="/menu" element={<Menu />} />
                <Route path="/user/reservation" element={<UserReservation />} />
                <Route path="/user/cart" element={<Cart />} />
                <Route path="/user/order" element={<UserOrder />} />
                <Route path="/user/order-history" element={<OrderHistory />} />
                <Route path="/user/payment" element={<UserPayment />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

