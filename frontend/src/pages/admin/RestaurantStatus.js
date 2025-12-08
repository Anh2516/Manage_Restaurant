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
      
      <div className="restaurant-status-grid">
        {sections.map((section) => (
          <div
            key={section.id}
            className="restaurant-status-card"
            onClick={() => setActiveSection(section.id)}
          >
            <div className="restaurant-status-icon">
              {section.id === 'dishes' && '🍽️'}
              {section.id === 'tables' && '🪑'}
              {section.id === 'customers' && '👥'}
              {section.id === 'combos' && '📦'}
            </div>
            <h2 className="restaurant-status-title">{section.label}</h2>
            <p className="restaurant-status-description">
              {section.id === 'dishes' && 'Quản lý thông tin món ăn, giá cả, hình ảnh'}
              {section.id === 'tables' && 'Quản lý thông tin bàn ăn, sức chứa'}
              {section.id === 'customers' && 'Quản lý thông tin khách hàng'}
              {section.id === 'combos' && 'Quản lý các combo món ăn'}
            </p>
            <button className="btn btn-primary restaurant-status-button">
              Xem chi tiết
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RestaurantStatus;

