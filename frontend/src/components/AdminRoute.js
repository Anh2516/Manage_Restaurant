import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute';

const AdminRoute = ({ children }) => {
  const { user } = useSelector(state => state.auth);
  const isAdmin = user && (user.role === 'admin' || user.role === 'manager');

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AdminProtectedRoute = ({ children }) => {
  return (
    <ProtectedRoute>
      <AdminRoute>
        {children}
      </AdminRoute>
    </ProtectedRoute>
  );
};

export default AdminProtectedRoute;

