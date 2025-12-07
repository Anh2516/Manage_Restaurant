import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminCustomers, updateCustomer, deleteCustomer } from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import './Admin.css';

const ManageCustomers = () => {
  const dispatch = useDispatch();
  const { customers, customersPagination, loading } = useSelector(state => state.admin);

  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });

  // Load ngay khi component mount hoặc khi search/page thay đổi
  useEffect(() => {
    dispatch(getAdminCustomers({ page, limit: 20, search }));
  }, [dispatch, page, search]);

  // Debounce search - reset về trang 1 khi search thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [search]);

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateCustomer({ id: editingCustomer.id, ...formData }));
      setShowModal(false);
      setEditingCustomer(null);
      setFormData({ name: '', phone: '', email: '', address: '' });
      dispatch(getAdminCustomers({ page, limit: 20, search }));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCustomer(null);
    setFormData({ name: '', phone: '', email: '', address: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa khách hàng này?')) {
      await dispatch(deleteCustomer(id));
      dispatch(getAdminCustomers({ page, limit: 20, search }));
    }
  };

  return (
    <div className="container">
      <h1>Quản lý khách hàng</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Tìm kiếm:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, số điện thoại, email hoặc mã..."
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách khách hàng..." />
      ) : (
        <div className="card">
          {customers.length === 0 ? (
            <p>Không tìm thấy khách hàng nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên</th>
                  <th>Số điện thoại</th>
                  <th>Email</th>
                  <th>Địa chỉ</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.code}</td>
                  <td>{customer.name}</td>
                  <td>{customer.phone || '-'}</td>
                  <td>{customer.email || '-'}</td>
                  <td>{customer.address || '-'}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleEdit(customer)}
                      style={{ marginRight: '5px' }}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(customer.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
          {customersPagination && (
            <Pagination
              pagination={customersPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showModal && editingCustomer && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Sửa thông tin khách hàng</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã khách hàng:</label>
                <input
                  type="text"
                  value={editingCustomer.code}
                  disabled
                  style={{ backgroundColor: '#f5f5f5' }}
                />
              </div>
              <div className="form-group">
                <label>Tên khách hàng *:</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Số điện thoại:</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Địa chỉ:</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows="3"
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success">
                  Cập nhật
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCustomers;

