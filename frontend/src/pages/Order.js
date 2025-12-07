import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchDishes, clearSearchResults as clearDishesSearch } from '../store/slices/dishesSlice';
import { searchCombos, clearSearchResults as clearCombosSearch } from '../store/slices/combosSlice';
import { getOrderByTable, createOrder, updateOrder, clearOrder } from '../store/slices/ordersSlice';
import api from '../api/axios';
import { formatMoney } from '../utils/formatMoney';
import './Order.css';

const Order = () => {
  const dispatch = useDispatch();
  const { searchResults: dishResults, loading: dishesLoading } = useSelector(state => state.dishes);
  const { searchResults: comboResults, loading: combosLoading } = useSelector(state => state.combos);
  const { currentOrder, loading: orderLoading } = useSelector(state => state.orders);

  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchType, setSearchType] = useState('dish'); // 'dish' or 'combo'
  const [orderItems, setOrderItems] = useState([]);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    // Load danh sách bàn
    api.get('/tables').then(res => {
      setTables(res.data);
    });
  }, []);

  useEffect(() => {
    // Load order hiện tại khi chọn bàn
    if (selectedTableId) {
      dispatch(getOrderByTable(selectedTableId)).then(result => {
        if (result.payload && result.payload.items) {
          setOrderItems(result.payload.items.map(item => ({
            id: item.id,
            item_id: item.dish_id || item.combo_id,
            item_type: item.item_type,
            item_name: item.item_name,
            quantity: item.quantity,
            unit_price: item.unit_price,
            subtotal: item.subtotal,
          })));
        } else {
          setOrderItems([]);
        }
      });
    }
  }, [selectedTableId, dispatch]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchKeyword.trim()) {
      alert('Vui lòng nhập từ khóa tìm kiếm');
      return;
    }
    if (searchType === 'dish') {
      await dispatch(searchDishes(searchKeyword));
    } else {
      await dispatch(searchCombos(searchKeyword));
    }
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setQuantity(1);
    setShowQuantityModal(true);
  };

  const handleAddItem = () => {
    if (!selectedItem || quantity < 1) {
      alert('Số lượng phải lớn hơn 0');
      return;
    }

    const newItem = {
      id: Date.now(), // Temporary ID
      item_id: selectedItem.id,
      item_type: searchType,
      item_name: selectedItem.name,
      quantity: parseInt(quantity),
      unit_price: selectedItem.current_price,
      subtotal: selectedItem.current_price * parseInt(quantity),
    };

    // Kiểm tra xem item đã có chưa
    const existingIndex = orderItems.findIndex(
      item => item.item_id === selectedItem.id && item.item_type === searchType
    );

    if (existingIndex >= 0) {
      // Cập nhật số lượng
      const updatedItems = [...orderItems];
      updatedItems[existingIndex].quantity += parseInt(quantity);
      updatedItems[existingIndex].subtotal = updatedItems[existingIndex].quantity * updatedItems[existingIndex].unit_price;
      setOrderItems(updatedItems);
    } else {
      // Thêm mới
      setOrderItems([...orderItems, newItem]);
    }

    setShowQuantityModal(false);
    setSelectedItem(null);
    setQuantity(1);
    dispatch(clearDishesSearch());
    dispatch(clearCombosSearch());
    setSearchKeyword('');
  };

  const handleRemoveItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(index);
      return;
    }
    const updatedItems = [...orderItems];
    updatedItems[index].quantity = parseInt(newQuantity);
    updatedItems[index].subtotal = updatedItems[index].quantity * updatedItems[index].unit_price;
    setOrderItems(updatedItems);
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleConfirmOrder = async () => {
    if (!selectedTableId) {
      alert('Vui lòng chọn bàn');
      return;
    }
    if (orderItems.length === 0) {
      alert('Vui lòng thêm ít nhất một món');
      return;
    }

    const orderData = {
      table_id: parseInt(selectedTableId),
      items: orderItems.map(item => ({
        item_id: item.item_id,
        item_type: item.item_type,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
      })),
    };

    try {
      if (currentOrder && currentOrder.id) {
        // Cập nhật order hiện có
        await dispatch(updateOrder({ orderId: currentOrder.id, items: orderData.items }));
        alert('Cập nhật order thành công!');
      } else {
        // Tạo order mới
        await dispatch(createOrder(orderData));
        alert('Tạo order thành công!');
      }
      // Reload order
      await dispatch(getOrderByTable(selectedTableId));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="container">
      <h1>Đặt món</h1>

      <div className="card">
        <div className="form-group">
          <label>Chọn bàn:</label>
          <select
            value={selectedTableId}
            onChange={(e) => setSelectedTableId(e.target.value)}
            required
          >
            <option value="">-- Chọn bàn --</option>
            {tables.map(table => (
              <option key={table.id} value={table.id}>
                {table.code} - {table.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedTableId && (
        <>
          <div className="card">
            <h2>Tìm kiếm món ăn/Combo</h2>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                style={{ width: '150px' }}
              >
                <option value="dish">Món ăn</option>
                <option value="combo">Combo</option>
              </select>
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Nhập tên món ăn..."
                style={{ flex: 1 }}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={dishesLoading || combosLoading}>
                Tìm kiếm
              </button>
            </form>

            {(searchType === 'dish' ? dishResults : comboResults).length > 0 && (
              <div className="results-section">
                <h3>Kết quả tìm kiếm:</h3>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Mã</th>
                      <th>Loại</th>
                      <th>Tên</th>
                      <th>Giá</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(searchType === 'dish' ? dishResults : comboResults).map((item) => (
                      <tr key={item.id}>
                        <td>{item.code}</td>
                        <td>{item.category || 'Combo'}</td>
                        <td>{item.name}</td>
                        <td>{formatMoney(item.current_price)}</td>
                        <td>
                          <button
                            className="btn btn-success"
                            onClick={() => handleSelectItem(item)}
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

          <div className="card">
            <h2>Danh sách món đã chọn</h2>
            {orderItems.length === 0 ? (
              <p>Chưa có món nào được chọn</p>
            ) : (
              <>
                <table className="table">
                  <thead>
                    <tr>
                      <th>STT</th>
                      <th>Tên món</th>
                      <th>Đơn giá</th>
                      <th>Số lượng</th>
                      <th>Thành tiền</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderItems.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{index + 1}</td>
                        <td>{item.item_name}</td>
                        <td>{formatMoney(item.unit_price)}</td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(index, e.target.value)}
                            style={{ width: '60px' }}
                          />
                        </td>
                        <td>{formatMoney(item.subtotal)}</td>
                        <td>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleRemoveItem(index)}
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>Tổng cộng:</td>
                      <td style={{ fontWeight: 'bold' }}>{formatMoney(calculateTotal())}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
                <button
                  className="btn btn-success"
                  onClick={handleConfirmOrder}
                  disabled={orderLoading}
                  style={{ marginTop: '20px' }}
                >
                  {orderLoading ? 'Đang xử lý...' : 'Xác nhận đặt món'}
                </button>
              </>
            )}
          </div>
        </>
      )}

      {showQuantityModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Nhập số lượng</h2>
              <button className="close-btn" onClick={() => setShowQuantityModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Tên món: {selectedItem?.name}</label>
            </div>
            <div className="form-group">
              <label>Giá: {formatMoney(selectedItem?.current_price)}</label>
            </div>
            <div className="form-group">
              <label>Số lượng:</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn btn-success" onClick={handleAddItem}>OK</button>
              <button className="btn btn-secondary" onClick={() => setShowQuantityModal(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Order;

