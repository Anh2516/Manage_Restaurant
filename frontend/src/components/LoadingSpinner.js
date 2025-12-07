import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ message = 'Đang tải...' }) => {
  return (
    <div className="loading-spinner-container">
      <div className="loading-spinner"></div>
      <p>{message}</p>
    </div>
  );
};

export default LoadingSpinner;

