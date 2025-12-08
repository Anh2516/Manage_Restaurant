import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getUserDishes, getUserCombos, getComboDetail } from '../../store/slices/userMenuSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { selectCartItemCount } from '../../store/slices/cartSlice';
import { formatMoney } from '../../utils/formatMoney';
import './Menu.css';

const Menu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { dishes, combos, selectedCombo, loading } = useSelector(state => state.userMenu);
  const cartItemCount = useSelector(selectCartItemCount);
  const [activeTab, setActiveTab] = useState('dishes');
  const [showComboModal, setShowComboModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    dispatch(getUserDishes());
    dispatch(getUserCombos());
  }, [dispatch]);

  const handleViewCombo = async (comboId) => {
    await dispatch(getComboDetail(comboId));
    setShowComboModal(true);
  };

  const handleAddToCart = (item, type) => {
    // Kiểm tra xem user đã đặt bàn chưa
    const hasTable = localStorage.getItem('selectedTableId');
    if (!hasTable) {
      alert('Vui lòng đặt bàn để tiếp tục');
      navigate('/user/reservation');
      return;
    }
    
    dispatch(addToCart({
      item_id: item.id,
      item_type: type,
      item_name: item.name,
      unit_price: item.current_price,
      image_url: item.image_url || null,
    }));
    alert(`Đã thêm "${item.name}" vào giỏ hàng!`);
  };

  // Lấy danh sách các danh mục duy nhất
  const categories = [...new Set(dishes.map(dish => dish.category))].sort();

  // Lọc món ăn theo tìm kiếm và danh mục
  const filteredDishes = dishes.filter(dish => {
    const matchesSearch = searchTerm === '' || 
      dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dish.description && dish.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === '' || dish.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Nhóm món ăn đã lọc theo loại
  const dishesByCategory = filteredDishes.reduce((acc, dish) => {
    if (!acc[dish.category]) {
      acc[dish.category] = [];
    }
    acc[dish.category].push(dish);
    return acc;
  }, {});

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Menu nhà hàng</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/user/cart')}
          style={{ position: 'relative' }}
        >
          Giỏ hàng
          {cartItemCount > 0 && (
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
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      <div className="menu-tabs">
        <button
          className={activeTab === 'dishes' ? 'active' : ''}
          onClick={() => setActiveTab('dishes')}
        >
          Món ăn
        </button>
        <button
          className={activeTab === 'combos' ? 'active' : ''}
          onClick={() => setActiveTab('combos')}
        >
          Combo
        </button>
      </div>

      {activeTab === 'dishes' && (
        <div className="menu-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm kiếm món ăn..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          <div className="category-filter">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-select"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div>Đang tải...</div>
      ) : (
        <>
          {activeTab === 'dishes' && (
            <div className="menu-content">
              {Object.keys(dishesByCategory).length === 0 ? (
                <div className="no-results">
                  <p>Không tìm thấy món ăn nào phù hợp với tiêu chí tìm kiếm.</p>
                </div>
              ) : (
                Object.keys(dishesByCategory).map((category) => (
                <div key={category} className="category-section">
                  <h2 className="category-title">{category}</h2>
                  <div className="dishes-grid">
                    {dishesByCategory[category].map((dish) => (
                      <div key={dish.id} className="dish-card">
                        {dish.image_url ? (
                          <img
                            src={dish.image_url.startsWith('http://') || dish.image_url.startsWith('https://') 
                              ? dish.image_url 
                              : `http://localhost:5000${dish.image_url}`}
                            alt={dish.name}
                            style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px 8px 0 0' }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '';
                              e.target.style.display = 'none';
                              const placeholder = e.target.parentElement.querySelector('.dish-image-placeholder');
                              if (placeholder) {
                                placeholder.style.display = 'flex';
                              }
                            }}
                          />
                        ) : null}
                        <div 
                          className="dish-image-placeholder"
                          style={{ 
                            display: dish.image_url ? 'none' : 'flex',
                            width: '100%', 
                            height: '200px', 
                            backgroundColor: '#f0f0f0', 
                            borderRadius: '8px 8px 0 0', 
                            alignItems: 'center', 
                            justifyContent: 'center' 
                          }}
                        >
                          <span style={{ color: '#999' }}>No image</span>
                        </div>
                        <div style={{ padding: '15px' }}>
                          <h3>{dish.name}</h3>
                          <p className="dish-code">Mã: {dish.code}</p>
                          {dish.description && <p className="dish-description">{dish.description}</p>}
                          <p className="dish-price">{formatMoney(dish.current_price)}</p>
                          <button
                            className="btn btn-success"
                            onClick={() => handleAddToCart(dish, 'dish')}
                            style={{ width: '100%', marginTop: '10px' }}
                          >
                            Thêm vào giỏ hàng
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'combos' && (
            <div className="menu-content">
              <div className="combos-grid">
                {combos.map((combo) => (
                  <div key={combo.id} className="combo-card">
                    <h3>{combo.name}</h3>
                    <p className="combo-code">Mã: {combo.code}</p>
                    {combo.description && <p className="combo-description">{combo.description}</p>}
                    <p className="combo-price">{formatMoney(combo.current_price)}</p>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleViewCombo(combo.id)}
                        style={{ flex: 1 }}
                      >
                        Xem chi tiết
                      </button>
                      <button
                        className="btn btn-success"
                        onClick={() => handleAddToCart(combo, 'combo')}
                        style={{ flex: 1 }}
                      >
                        Thêm vào giỏ hàng
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {showComboModal && selectedCombo && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{selectedCombo.name}</h2>
              <button className="close-btn" onClick={() => setShowComboModal(false)}>×</button>
            </div>
            <div className="combo-detail">
              <p><strong>Mã:</strong> {selectedCombo.code}</p>
              <p><strong>Mô tả:</strong> {selectedCombo.description || '-'}</p>
              <p><strong>Giá:</strong> {formatMoney(selectedCombo.current_price)}</p>
              <h3>Danh sách món trong combo:</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã món</th>
                    <th>Tên món</th>
                    <th>Số lượng</th>
                    <th>Giá</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCombo.items?.map((item, index) => (
                    <tr key={index}>
                      <td>{item.dish_code}</td>
                      <td>{item.dish_name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatMoney(item.dish_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                className="btn btn-secondary"
                onClick={() => setShowComboModal(false)}
                style={{ marginTop: '20px' }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;

