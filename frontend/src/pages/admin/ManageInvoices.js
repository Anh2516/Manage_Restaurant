import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminInvoices, getInvoiceDetail, updateInvoice } from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatMoney } from '../../utils/formatMoney';
import './Admin.css';

const ManageInvoices = () => {
  const dispatch = useDispatch();
  const { invoices, invoicesPagination, selectedInvoice, loading } = useSelector(state => state.admin);

  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({ invoiceId: null, status: '', payment_method: '' });

  // Load ngay khi component mount hoặc khi filter/page thay đổi
  useEffect(() => {
    dispatch(getAdminInvoices({ page, limit: 20, start_date: startDate, end_date: endDate, payment_method: paymentMethod, status }));
  }, [dispatch, page, startDate, endDate, paymentMethod, status]);

  // Debounce filters - reset về trang 1 khi filter thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [startDate, endDate, paymentMethod, status]);

  const handleViewDetail = async (id) => {
    await dispatch(getInvoiceDetail(id));
    setShowDetailModal(true);
  };

  const handleUpdateInvoice = async () => {
    if (!updateData.invoiceId) {
      alert('Không tìm thấy hóa đơn để cập nhật');
      return;
    }
    
    if (window.confirm('Bạn có chắc muốn cập nhật hóa đơn này?')) {
      await dispatch(updateInvoice({
        id: updateData.invoiceId,
        status: updateData.status,
        payment_method: updateData.payment_method,
      }));
      await dispatch(getInvoiceDetail(updateData.invoiceId));
      setShowUpdateModal(false);
      setUpdateData({ invoiceId: null, status: '', payment_method: '' });
      dispatch(getAdminInvoices({ page, limit: 20, start_date: startDate, end_date: endDate, payment_method: paymentMethod, status }));
    }
  };

  const handleOpenUpdateModal = async (invoice) => {
    // Load chi tiết invoice để đảm bảo có đầy đủ thông tin
    await dispatch(getInvoiceDetail(invoice.id));
    setUpdateData({
      invoiceId: invoice.id,
      status: invoice.status || 'pending',
      payment_method: invoice.payment_method || 'cash',
    });
    setShowUpdateModal(true);
  };

  const handlePrintInvoice = (invoice) => {
    // Tạo cửa sổ mới để in
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Hóa đơn ${invoice.invoice_code}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; font-size: 18px; }
          </style>
        </head>
        <body>
          <h1>HÓA ĐƠN THANH TOÁN</h1>
          <p><strong>Mã hóa đơn:</strong> ${invoice.invoice_code}</p>
          <p><strong>Mã bàn:</strong> ${invoice.table_code}</p>
          <p><strong>Khách hàng:</strong> ${invoice.customer_username || invoice.customer_full_name || invoice.customer_name || 'Khách vãng lai'}</p>
          <p><strong>Phương thức:</strong> ${invoice.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</p>
          <p><strong>Trạng thái:</strong> ${invoice.status === 'pending' ? 'Chờ thanh toán' : invoice.status === 'paid' ? 'Đã thanh toán' : 'Đã hủy'}</p>
          <p><strong>Ngày:</strong> ${invoice.payment_date ? new Date(invoice.payment_date).toLocaleString('vi-VN') : 'Chưa thanh toán'}</p>
          <table>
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
              ${invoice.items?.map((item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.item_name}</td>
                  <td>${formatMoney(item.unit_price)}</td>
                  <td>${item.quantity}</td>
                  <td>${formatMoney(item.subtotal)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4" style="text-align: right;"><strong>TỔNG CỘNG:</strong></td>
                <td class="total">${formatMoney(invoice.total_amount)}</td>
              </tr>
            </tfoot>
          </table>
          <p style="text-align: center; margin-top: 30px;">Cảm ơn quý khách!</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Chờ thanh toán',
      paid: 'Đã thanh toán',
      cancelled: 'Đã hủy',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      paid: '#28a745',
      cancelled: '#dc3545',
    };
    return colors[status] || '#6c757d';
  };

  return (
    <div className="container">
      <h1>Quản lý hóa đơn</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Từ ngày:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Đến ngày:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Phương thức thanh toán:</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Tất cả</option>
              <option value="cash">Tiền mặt</option>
              <option value="transfer">Chuyển khoản</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Trạng thái:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Tất cả</option>
              <option value="pending">Chờ thanh toán</option>
              <option value="paid">Đã thanh toán</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách hóa đơn..." />
      ) : (
        <div className="card">
          {invoices.length === 0 ? (
            <p>Không tìm thấy hóa đơn nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã hóa đơn</th>
                  <th>Mã bàn</th>
                  <th>Tên bàn</th>
                  <th>Khách hàng</th>
                  <th>Phương thức</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Ngày thanh toán</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.invoice_code}</td>
                  <td>{invoice.table_code}</td>
                  <td>{invoice.table_name}</td>
                  <td>{invoice.customer_username || invoice.customer_full_name || invoice.customer_name || 'Khách vãng lai'}</td>
                  <td style={{ paddingLeft: '10px' }}>{invoice.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</td>
                  <td>
                    <span
                      style={{
                        padding: '8px 16px',
                        borderRadius: '6px',
                        backgroundColor: getStatusColor(invoice.status),
                        color: 'white',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        display: 'inline-block',
                        minWidth: '120px',
                        textAlign: 'center',
                      }}
                    >
                      {getStatusLabel(invoice.status)}
                    </span>
                  </td>
                  <td>{formatMoney(invoice.total_amount)}</td>
                  <td>{invoice.payment_date ? new Date(invoice.payment_date).toLocaleString('vi-VN') : 'Chưa thanh toán'}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleViewDetail(invoice.id)}
                      style={{ marginRight: '5px', marginBottom: '5px' }}
                    >
                      Chi tiết
                    </button>
                    <button
                      className="btn btn-success"
                      onClick={() => handleOpenUpdateModal(invoice)}
                      style={{ marginRight: '5px', marginBottom: '5px' }}
                    >
                      Cập nhật
                    </button>
                    <button
                      className="btn btn-info"
                      onClick={async () => {
                        const result = await dispatch(getInvoiceDetail(invoice.id));
                        if (result.payload) {
                          handlePrintInvoice(result.payload);
                        }
                      }}
                      style={{ marginBottom: '5px' }}
                    >
                      In hóa đơn
                    </button>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
          {invoicesPagination && (
            <Pagination
              pagination={invoicesPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showDetailModal && selectedInvoice && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2>Chi tiết hóa đơn: {selectedInvoice.invoice_code}</h2>
              <button className="close-btn" onClick={() => setShowDetailModal(false)}>×</button>
            </div>
            <div className="invoice-detail">
              <p><strong>Mã bàn:</strong> {selectedInvoice.table_code}</p>
              <p><strong>Khách hàng:</strong> {selectedInvoice.customer_username || selectedInvoice.customer_full_name || selectedInvoice.customer_name || 'Khách vãng lai'}</p>
              <p>
                <strong>Phương thức:</strong> {selectedInvoice.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}
              </p>
              <p>
                <strong>Trạng thái:</strong>{' '}
                <span
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    backgroundColor: getStatusColor(selectedInvoice.status),
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    display: 'inline-block',
                    minWidth: '120px',
                    textAlign: 'center',
                  }}
                >
                  {getStatusLabel(selectedInvoice.status)}
                </span>
              </p>
              <p><strong>Ngày thanh toán:</strong> {selectedInvoice.payment_date ? new Date(selectedInvoice.payment_date).toLocaleString('vi-VN') : 'Chưa thanh toán'}</p>
              
              <h3 style={{ marginTop: '20px' }}>Chi tiết món ăn:</h3>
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
                  {selectedInvoice.items?.map((item, index) => (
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
                    <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>TỔNG CỘNG:</td>
                    <td style={{ fontWeight: 'bold', fontSize: '18px' }}>
                      {formatMoney(selectedInvoice.total_amount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  className="btn btn-success"
                  onClick={() => {
                    setUpdateData({
                      invoiceId: selectedInvoice.id,
                      status: selectedInvoice.status || 'pending',
                      payment_method: selectedInvoice.payment_method || 'cash',
                    });
                    setShowDetailModal(false);
                    setShowUpdateModal(true);
                  }}
                >
                  Cập nhật
                </button>
                <button
                  className="btn btn-info"
                  onClick={() => handlePrintInvoice(selectedInvoice)}
                >
                  In hóa đơn
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowDetailModal(false)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUpdateModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Cập nhật hóa đơn</h2>
              <button className="close-btn" onClick={() => setShowUpdateModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Trạng thái *:</label>
              <select
                value={updateData.status}
                onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                required
                style={{ width: '100%' }}
              >
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phương thức thanh toán *:</label>
              <select
                value={updateData.payment_method}
                onChange={(e) => setUpdateData({ ...updateData, payment_method: e.target.value })}
                required
                style={{ width: '100%' }}
              >
                <option value="cash">Tiền mặt</option>
                <option value="transfer">Chuyển khoản</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button
                className="btn btn-success"
                onClick={handleUpdateInvoice}
                disabled={loading}
              >
                {loading ? 'Đang xử lý...' : 'Xác nhận'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowUpdateModal(false);
                  setUpdateData({ invoiceId: null, status: '', payment_method: '' });
                }}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageInvoices;

