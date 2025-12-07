import React, { useState } from 'react';
import ManageDishes from './ManageDishes';
import ManageTables from './ManageTables';
import ManageCustomers from './ManageCustomers';
import ManageCombos from './ManageCombos';
import './Admin.css';

const RestaurantStatus = () => {
  const [activeSection, setActiveSection] = useState(null);

  const sections = [
    { id: 'dishes', label: 'Quản lý món ăn', component: ManageDishes },
    { id: 'tables', label: 'Quản lý bàn', component: ManageTables },
    { id: 'customers', label: 'Quản lý khách hàng', component: ManageCustomers },
    { id: 'combos', label: 'Quản lý combo', component: ManageCombos },
  ];

  const ActiveComponent = activeSection ? sections.find(s => s.id === activeSection)?.component : null;

  if (activeSection) {
    return (
      <div className="container">
        <div style={{ marginBottom: '20px' }}>
          <button
            className="btn btn-secondary"
            onClick={() => setActiveSection(null)}
            style={{ marginBottom: '20px' }}
          >
            ← Quay lại
          </button>
        </div>
        {ActiveComponent && <ActiveComponent />}
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Trạng thái nhà hàng</h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px',
        marginTop: '30px'
      }}>
        {sections.map((section) => (
          <div
            key={section.id}
            className="card"
            style={{
              cursor: 'pointer',
              transition: 'transform 0.3s, box-shadow 0.3s, border-color 0.3s',
              textAlign: 'center',
              padding: '30px',
              border: '2px solid #f0f0f0',
            }}
            onClick={() => setActiveSection(section.id)}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(228, 0, 43, 0.2)';
              e.currentTarget.style.borderColor = '#E4002B';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
              e.currentTarget.style.borderColor = '#f0f0f0';
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>
              {section.id === 'dishes' && '🍽️'}
              {section.id === 'tables' && '🪑'}
              {section.id === 'customers' && '👥'}
              {section.id === 'combos' && '📦'}
            </div>
            <h2 style={{ margin: '10px 0', color: '#E4002B', fontWeight: '700' }}>{section.label}</h2>
            <p style={{ color: '#666', fontSize: '14px' }}>
              {section.id === 'dishes' && 'Quản lý thông tin món ăn, giá cả, hình ảnh'}
              {section.id === 'tables' && 'Quản lý thông tin bàn ăn, sức chứa'}
              {section.id === 'customers' && 'Quản lý thông tin khách hàng'}
              {section.id === 'combos' && 'Quản lý các combo món ăn'}
            </p>
            <button
              className="btn btn-primary"
              style={{ marginTop: '15px', width: '100%' }}
            >
              Xem chi tiết
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RestaurantStatus;

