import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchDishes, clearSearchResults } from '../store/slices/dishesSlice';
import { importInventory } from '../store/slices/inventorySlice';
import { formatMoney } from '../utils/formatMoney';
import './Import.css';

const Import = () => {
  const dispatch = useDispatch();
  const { searchResults, loading: dishesLoading } = useSelector(state => state.dishes);
  const { loading: importLoading } = useSelector(state => state.inventory);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedDish, setSelectedDish] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [importPrice, setImportPrice] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchKeyword.trim()) {
      alert('Vui lòng nhập từ khóa tìm kiếm');
      return;
    }
    await dispatch(searchDishes(searchKeyword));
  };

  const handleSelectDish = (dish) => {
    setSelectedDish(dish);
    setQuantity('');
    setImportPrice('');
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!selectedDish || !quantity || !importPrice) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (parseInt(quantity) < 1 || parseFloat(importPrice) < 0) {
      alert('Số lượng và giá nhập phải lớn hơn 0');
      return;
    }

    try {
      await dispatch(importInventory({
        dish_id: selectedDish.id,
        quantity: parseInt(quantity),
        import_price: parseFloat(importPrice),
      }));
      alert('Nhập hàng thành công!');
      // Reset form
      setSelectedDish(null);
      setQuantity('');
      setImportPrice('');
      dispatch(clearSearchResults());
      setSearchKeyword('');
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="container">
      <h1>Nhập hàng</h1>

      <div className="card">
        <h2>Tìm kiếm món ăn</h2>
        <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
          <div className="form-group">
            <label>Tên món ăn:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Nhập tên món ăn..."
                style={{ flex: 1 }}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={dishesLoading}>
                {dishesLoading ? 'Đang tìm...' : 'Tìm kiếm'}
              </button>
            </div>
          </div>
        </form>

        {searchResults.length > 0 && (
          <div className="results-section">
            <h3>Kết quả tìm kiếm:</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Loại</th>
                  <th>Tên</th>
                  <th>Giá bán</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {searchResults.map((dish) => (
                  <tr
                    key={dish.id}
                    className={selectedDish?.id === dish.id ? 'selected' : ''}
                    onClick={() => handleSelectDish(dish)}
                  >
                    <td>{dish.code}</td>
                    <td>{dish.category}</td>
                    <td>{dish.name}</td>
                    <td>{formatMoney(dish.current_price)}</td>
                    <td>
                      <button
                        className="btn btn-success"
                        onClick={() => handleSelectDish(dish)}
                      >
                        Chọn
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedDish && (
        <div className="card">
          <h2>Thông tin nhập hàng</h2>
          <div className="selected-dish-info">
            <p><strong>Mã món:</strong> {selectedDish.code}</p>
            <p><strong>Tên món:</strong> {selectedDish.name}</p>
            <p><strong>Loại:</strong> {selectedDish.category}</p>
            <p><strong>Giá bán hiện tại:</strong> {formatMoney(selectedDish.current_price)}</p>
          </div>

          <form onSubmit={handleImport}>
            <div className="form-group">
              <label>Số lượng nhập:</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Giá nhập (đơn vị: đ):</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={importPrice}
                onChange={(e) => setImportPrice(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-success"
              disabled={importLoading}
            >
              {importLoading ? 'Đang xử lý...' : 'Nhập hàng'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Import;

