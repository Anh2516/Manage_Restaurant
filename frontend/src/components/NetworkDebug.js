// Component để debug network connection
import React, { useEffect, useState } from 'react';
import api from '../api/axios';

const NetworkDebug = () => {
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState(null);
  const [apiUrl, setApiUrl] = useState('');

  useEffect(() => {
    const checkConnection = async () => {
      const url = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      setApiUrl(url);
      
      try {
        const response = await api.get('/auth/test');
        setStatus('connected');
        setError(null);
        console.log('✅ Backend connection OK:', response.data);
      } catch (err) {
        setStatus('failed');
        setError(err.message);
        console.error('❌ Backend connection failed:', err);
      }
    };

    checkConnection();
  }, []);

  if (process.env.NODE_ENV !== 'development') {
    return null; // Chỉ hiển thị trong development
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      padding: '10px',
      backgroundColor: status === 'connected' ? '#d4edda' : '#f8d7da',
      border: `1px solid ${status === 'connected' ? '#c3e6cb' : '#f5c6cb'}`,
      borderRadius: '4px',
      fontSize: '12px',
      zIndex: 9999,
      maxWidth: '300px'
    }}>
      <div><strong>Network Debug:</strong></div>
      <div>Status: <strong>{status === 'connected' ? '✅ Connected' : status === 'checking' ? '⏳ Checking...' : '❌ Failed'}</strong></div>
      <div>API URL: {apiUrl}</div>
      {error && <div style={{ color: 'red', marginTop: '5px' }}>Error: {error}</div>}
    </div>
  );
};

export default NetworkDebug;

