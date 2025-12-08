import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Home from '../pages/Home';

const HomeRedirect = () => {
  const { user } = useSelector(state => state.auth);
  const isAdmin = user && (user.role === 'admin' || user.role === 'manager');
  
  if (isAdmin) {
    return <Navigate to="/admin/restaurant-status" replace />;
  }
  
  return <Home />;
};

export default HomeRedirect;

