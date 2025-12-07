import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderByTable } from '../store/slices/ordersSlice';
import { processPayment, clearInvoice } from '../store/slices/paymentsSlice';
import { updateOrder } from '../store/slices/ordersSlice';
import api from '../api/axios';
import { formatMoney } from '../utils/formatMoney';
import './Payment.css';

const Payment = () => {
  const dispatch = useDispatch();
  const { currentOrder, loading: orderLoading } = useSelector(state => state.orders);
  const { invoice, loading: paymentLoading } = useSelector(state => state.payments);

  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    api.get('/tables').then(res => {
      setTables(res.data);
    });
  }, []);

  useEffect(() => {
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

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) {
      const newItems = orderItems.filter((_, i) => i !== index);
      setOrderItems(newItems);
      return;
    }
    const updatedItems = [...orderItems];
    updatedItems[index].quantity = parseInt(newQuantity);
    updatedItems[index].subtotal = updatedItems[index].quantity * updatedItems[index].unit_price;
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
      await dispatch(updateOrder({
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
      await dispatch(getOrderByTable(selectedTableId));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.subtotal, 0);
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
    await dispatch(updateOrder({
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
      await dispatch(processPayment({
        order_id: currentOrder.id,
        payment_method: paymentMethod,
      }));
      // In hóa đơn
      window.print();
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

          {selectedTableId && currentOrder && (
            <div className="card">
              <h2>Hóa đơn chi tiết</h2>
              <div className="invoice-header">
                <p><strong>Mã bàn:</strong> {currentOrder.table_code}</p>
                <p><strong>Tên khách hàng:</strong> {currentOrder.customer_name || 'Khách vãng lai'}</p>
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
                <h3>Phương thức thanh toán:</h3>
                <div className="form-group">
                  <label>
                    <input
                      type="radio"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    Tiền mặt
                  </label>
                  <label style={{ marginLeft: '20px' }}>
                    <input
                      type="radio"
                      value="transfer"
                      checked={paymentMethod === 'transfer'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    Chuyển khoản
                  </label>
                </div>
                <button
                  className="btn btn-success"
                  onClick={handleProcessPayment}
                  disabled={paymentLoading || orderLoading}
                  style={{ marginTop: '10px' }}
                >
                  {paymentLoading ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
                </button>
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
            <p><strong>Tên khách hàng:</strong> {invoice.customer_name || 'Khách vãng lai'}</p>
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

export default Payment;

