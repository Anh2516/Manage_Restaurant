import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUserDishes, getUserCombos, getComboDetail } from '../../store/slices/userMenuSlice';
import {
  getUserTables,
  getUserOrderByTable,
  createUserOrder,
  updateUserOrder,
  clearOrder,
} from '../../store/slices/userSlice';
import { formatMoney } from '../../utils/formatMoney';
import './UserPages.css';

const UserOrder = () => {
  const dispatch = useDispatch();
  const { tables, currentOrder, loading: orderLoading } = useSelector(state => state.user);
  const { dishes, combos, loading: menuLoading } = useSelector(state => state.userMenu);

  const [selectedTableId, setSelectedTableId] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchType, setSearchType] = useState('dish');
  const [orderItems, setOrderItems] = useState([]);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    dispatch(getUserTables());
    dispatch(getUserDishes());
    dispatch(getUserCombos());
  }, [dispatch]);

  useEffect(() => {
    if (selectedTableId) {
      dispatch(getUserOrderByTable(selectedTableId)).then(result => {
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

  const filteredItems = searchType === 'dish'
    ? dishes.filter(item => item.name.toLowerCase().includes(searchKeyword.toLowerCase()))
    : combos.filter(item => item.name.toLowerCase().includes(searchKeyword.toLowerCase()));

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
      id: Date.now(),
      item_id: selectedItem.id,
      item_type: searchType,
      item_name: selectedItem.name,
      quantity: parseInt(quantity),
      unit_price: selectedItem.current_price,
      subtotal: selectedItem.current_price * parseInt(quantity),
    };

    const existingIndex = orderItems.findIndex(
      item => item.item_id === selectedItem.id && item.item_type === searchType
    );

    if (existingIndex >= 0) {
      const updatedItems = [...orderItems];
      updatedItems[existingIndex].quantity += parseInt(quantity);
      updatedItems[existingIndex].subtotal = updatedItems[existingIndex].quantity * updatedItems[existingIndex].unit_price;
      setOrderItems(updatedItems);
    } else {
      setOrderItems([...orderItems, newItem]);
    }

    setShowQuantityModal(false);
    setSelectedItem(null);
    setQuantity(1);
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
        await dispatch(updateUserOrder({ orderId: currentOrder.id, items: orderData.items }));
        alert('Cập nhật order thành công!');
      } else {
        await dispatch(createUserOrder(orderData));
        alert('Tạo order thành công!');
      }
      await dispatch(getUserOrderByTable(selectedTableId));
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
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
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
              />
            </div>

            {filteredItems.length > 0 && (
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
                    {filteredItems.map((item) => (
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

      {showQuantityModal && selectedItem && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Nhập số lượng</h2>
              <button className="close-btn" onClick={() => setShowQuantityModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Tên món: {selectedItem.name}</label>
            </div>
            <div className="form-group">
              <label>Giá: {formatMoney(selectedItem.current_price)}</label>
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

export default UserOrder;

