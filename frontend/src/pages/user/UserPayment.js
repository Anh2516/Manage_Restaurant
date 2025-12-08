import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getUserTables,
  getUserOrderByTable,
  updateUserOrder,
  processUserPayment,
  clearInvoice,
} from '../../store/slices/userSlice';
import { formatMoney } from '../../utils/formatMoney';
import './UserPages.css';

const UserPayment = () => {
  const dispatch = useDispatch();
  const { tables, currentOrder, invoice, loading } = useSelector(state => state.user);

  const [selectedTableId, setSelectedTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [orderItems, setOrderItems] = useState([]);
  const [hasSelectedTableFromReservation, setHasSelectedTableFromReservation] = useState(false);

  useEffect(() => {
    dispatch(getUserTables());
    // Tự động chọn bàn từ localStorage nếu có (từ đặt bàn hoặc đặt món)
    const savedTableId = localStorage.getItem('selectedTableId');
    if (savedTableId) {
      setSelectedTableId(savedTableId);
      setHasSelectedTableFromReservation(true);
    }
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
            quantity: Number(item.quantity) || 1,
            unit_price: Number(item.unit_price) || 0,
            subtotal: Number(item.subtotal) || 0,
          })));
        } else {
          setOrderItems([]);
        }
      });
    }
  }, [selectedTableId, dispatch]);

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) {
      const newItems = orderItems.filter((_, i) => i !== index);
      setOrderItems(newItems);
      return;
    }
    const updatedItems = [...orderItems];
    updatedItems[index].quantity = Number(newQuantity);
    updatedItems[index].subtotal = Number(updatedItems[index].quantity) * Number(updatedItems[index].unit_price);
    setOrderItems(updatedItems);
  };

  const handleRemoveItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  const handleSaveChanges = async () => {
    if (!currentOrder || !currentOrder.id) {
      alert('Không có order để cập nhật');
      return;
    }

    try {
      await dispatch(updateUserOrder({
        orderId: currentOrder.id,
        items: orderItems.map(item => ({
          item_id: item.item_id,
          item_type: item.item_type,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
        })),
      }));
      alert('Cập nhật thành công!');
      await dispatch(getUserOrderByTable(selectedTableId));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => {
      const subtotal = typeof item.subtotal === 'number' ? item.subtotal : Number(item.subtotal) || 0;
      return sum + subtotal;
    }, 0);
  };

  const handleProcessPayment = async () => {
    if (!currentOrder || !currentOrder.id) {
      alert('Không có order để thanh toán');
      return;
    }

    if (orderItems.length === 0) {
      alert('Không có món nào để thanh toán');
      return;
    }

    // Cập nhật order trước khi thanh toán
    await dispatch(updateUserOrder({
      orderId: currentOrder.id,
      items: orderItems.map(item => ({
        item_id: item.item_id,
        item_type: item.item_type,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
      })),
    }));

    try {
      await dispatch(processUserPayment({
        order_id: currentOrder.id,
        payment_method: paymentMethod,
      }));
      // Xóa table_id khỏi localStorage sau khi tạo hóa đơn
      localStorage.removeItem('selectedTableId');
      localStorage.removeItem('selectedTableCode');
      localStorage.removeItem('selectedTableName');
      alert('Đã tạo hóa đơn thành công! Hóa đơn đang chờ admin xác nhận thanh toán.');
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="container">
      <h1>Thanh toán</h1>

      {!invoice ? (
        <>
          <div className="card">
            <div className="form-group">
              <label>Bàn đã chọn:</label>
              {hasSelectedTableFromReservation ? (
                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#d4edda', 
                  border: '2px solid #28a745', 
                  borderRadius: '4px',
                  fontSize: '16px'
                }}>
                  <strong>Bàn của bạn:</strong> {localStorage.getItem('selectedTableCode')} - {localStorage.getItem('selectedTableName')}
                </div>
              ) : (
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  required
                >
                  <option value="">-- Chọn bàn --</option>
                  {tables
                    .filter(table => {
                      // Chỉ hiển thị bàn có status = 'available' hoặc bàn của người dùng hiện tại
                      const savedTableId = localStorage.getItem('selectedTableId');
                      const isMyTable = savedTableId && table.id.toString() === savedTableId;
                      return table.status === 'available' || isMyTable;
                    })
                    .map(table => (
                      <option key={table.id} value={table.id}>
                        {table.code} - {table.name}
                        {table.status !== 'available' && table.id.toString() !== localStorage.getItem('selectedTableId') ? ' (Đang sử dụng)' : ''}
                      </option>
                    ))}
                </select>
              )}
            </div>
          </div>

          {selectedTableId && currentOrder && (
            <div className="card">
              <h2>Hóa đơn chi tiết</h2>
              <div className="invoice-header">
                <p><strong>Mã bàn:</strong> {currentOrder.table_code}</p>
              </div>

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
                    <td style={{ fontWeight: 'bold', fontSize: '18px' }}>
                      {formatMoney(calculateTotal())}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>

              <div style={{ marginTop: '20px' }}>
                <button
                  className="btn btn-primary"
                  onClick={handleSaveChanges}
                  style={{ marginRight: '10px' }}
                >
                  Lưu thay đổi
                </button>
              </div>

              <div className="payment-section">
                <h3 style={{ marginBottom: '20px' }}>Phương thức thanh toán:</h3>
                <div style={{ 
                  display: 'flex', 
                  gap: '15px', 
                  marginBottom: '25px',
                  flexWrap: 'wrap'
                }}>
                  <div
                    onClick={() => setPaymentMethod('cash')}
                    style={{
                      flex: '1',
                      minWidth: '200px',
                      padding: '20px',
                      border: paymentMethod === 'cash' ? '2px solid #28a745' : '2px solid #ddd',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: paymentMethod === 'cash' ? '#f0f9f4' : '#fff',
                      transition: 'all 0.3s ease',
                      textAlign: 'center',
                    }}
                    onMouseEnter={(e) => {
                      if (paymentMethod !== 'cash') {
                        e.currentTarget.style.borderColor = '#28a745';
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (paymentMethod !== 'cash') {
                        e.currentTarget.style.borderColor = '#ddd';
                        e.currentTarget.style.backgroundColor = '#fff';
                      }
                    }}
                  >
                    <div style={{ fontSize: '32px', marginBottom: '10px' }}>💵</div>
                    <div style={{ 
                      fontWeight: 'bold', 
                      fontSize: '16px',
                      color: paymentMethod === 'cash' ? '#28a745' : '#333',
                      marginBottom: '5px'
                    }}>
                      Tiền mặt
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      Thanh toán trực tiếp tại quầy
                    </div>
                    {paymentMethod === 'cash' && (
                      <div style={{ 
                        marginTop: '10px', 
                        color: '#28a745',
                        fontWeight: 'bold',
                        fontSize: '14px'
                      }}>
                        ✓ Đã chọn
                      </div>
                    )}
                  </div>
                  <div
                    onClick={() => setPaymentMethod('transfer')}
                    style={{
                      flex: '1',
                      minWidth: '200px',
                      padding: '20px',
                      border: paymentMethod === 'transfer' ? '2px solid #007bff' : '2px solid #ddd',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: paymentMethod === 'transfer' ? '#f0f7ff' : '#fff',
                      transition: 'all 0.3s ease',
                      textAlign: 'center',
                    }}
                    onMouseEnter={(e) => {
                      if (paymentMethod !== 'transfer') {
                        e.currentTarget.style.borderColor = '#007bff';
                        e.currentTarget.style.backgroundColor = '#f8f9fa';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (paymentMethod !== 'transfer') {
                        e.currentTarget.style.borderColor = '#ddd';
                        e.currentTarget.style.backgroundColor = '#fff';
                      }
                    }}
                  >
                    <div style={{ fontSize: '32px', marginBottom: '10px' }}>🏦</div>
                    <div style={{ 
                      fontWeight: 'bold', 
                      fontSize: '16px',
                      color: paymentMethod === 'transfer' ? '#007bff' : '#333',
                      marginBottom: '5px'
                    }}>
                      Chuyển khoản
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      Thanh toán qua ngân hàng
                    </div>
                    {paymentMethod === 'transfer' && (
                      <div style={{ 
                        marginTop: '10px', 
                        color: '#007bff',
                        fontWeight: 'bold',
                        fontSize: '14px'
                      }}>
                        ✓ Đã chọn
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
                  <button
                    className="btn btn-success"
                    onClick={handleProcessPayment}
                    disabled={loading}
                    style={{ 
                      minWidth: '200px',
                      padding: '12px 30px',
                      fontSize: '16px',
                      fontWeight: 'bold'
                    }}
                  >
                    {loading ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedTableId && !currentOrder && (
            <div className="card">
              <p>Bàn này chưa có order nào.</p>
            </div>
          )}
        </>
      ) : (
        <div className="card invoice-print">
          <div className="invoice-header">
            <h2>HÓA ĐƠN THANH TOÁN</h2>
            <p><strong>Mã hóa đơn:</strong> {invoice.invoice_code}</p>
            <p><strong>Mã bàn:</strong> {invoice.table_code}</p>
            <p><strong>Ngày thanh toán:</strong> {new Date(invoice.payment_date).toLocaleString('vi-VN')}</p>
            <p><strong>Phương thức:</strong> {invoice.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</p>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên món</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={item.id || index}>
                  <td>{index + 1}</td>
                  <td>{item.item_name}</td>
                  <td>{formatMoney(item.unit_price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '18px' }}>TỔNG CỘNG:</td>
                <td style={{ fontWeight: 'bold', fontSize: '20px' }}>
                  {formatMoney(invoice.total_amount)}
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="invoice-footer">
            <p>Cảm ơn quý khách!</p>
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button className="btn btn-primary" onClick={handlePrintInvoice}>In hóa đơn</button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                dispatch(clearInvoice());
                setSelectedTableId('');
              }}
            >
              Thanh toán mới
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPayment;

