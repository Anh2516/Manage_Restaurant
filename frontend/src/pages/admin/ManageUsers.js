import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getAdminUsers, updateUser, deleteUser } from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import './Admin.css';

const ManageUsers = () => {
  const dispatch = useDispatch();
  const { users, usersPagination, loading } = useSelector(state => state.admin);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    role: 'user',
    is_active: true,
  });

  // Load ngay khi component mount hoặc khi search/page/roleFilter thay đổi
  useEffect(() => {
    dispatch(getAdminUsers({ page, limit: 20, search, role: roleFilter }));
  }, [dispatch, page, search, roleFilter]);

  // Debounce search - reset về trang 1 khi search hoặc roleFilter thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [search, roleFilter]);

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      full_name: user.full_name || '',
      role: user.role,
      is_active: user.is_active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateUser({ id: editingUser.id, ...formData }));
      setShowModal(false);
      setEditingUser(null);
      setFormData({ full_name: '', role: 'user', is_active: true });
      dispatch(getAdminUsers({ page, limit: 20, search, role: roleFilter }));
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({ full_name: '', role: 'user', is_active: true });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa người dùng này?')) {
      await dispatch(deleteUser(id));
      dispatch(getAdminUsers({ page, limit: 20, search, role: roleFilter }));
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Quản trị viên',
      manager: 'Quản lý',
      staff: 'Nhân viên',
      user: 'Khách hàng',
    };
    return labels[role] || role;
  };

  return (
    <div className="container">
      <h1>Quản lý người dùng</h1>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Tìm kiếm:</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo username, email, tên..."
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Lọc theo vai trò:</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Tất cả</option>
              <option value="admin">Quản trị viên</option>
              <option value="manager">Quản lý</option>
              <option value="staff">Nhân viên</option>
              <option value="user">Khách hàng</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách người dùng..." />
      ) : (
        <div className="card">
          {users.length === 0 ? (
            <p>Không tìm thấy người dùng nào.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Họ và tên</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>{user.full_name || '-'}</td>
                    <td>{getRoleLabel(user.role)}</td>
                    <td>
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          backgroundColor: user.is_active ? '#28a745' : '#dc3545',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        {user.is_active ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleEdit(user)}
                        style={{ marginRight: '5px', marginBottom: '5px' }}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(user.id)}
                        style={{ marginBottom: '5px' }}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {usersPagination && (
            <Pagination
              pagination={usersPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showModal && editingUser && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Sửa người dùng</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Username:</label>
                <input
                  type="text"
                  value={editingUser.username}
                  disabled
                  style={{ backgroundColor: '#f5f5f5' }}
                />
                <small style={{ color: '#666' }}>Username không thể thay đổi</small>
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={editingUser.email}
                  disabled
                  style={{ backgroundColor: '#f5f5f5' }}
                />
                <small style={{ color: '#666' }}>Email không thể thay đổi</small>
              </div>
              <div className="form-group">
                <label>Họ và tên:</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Nhập họ và tên"
                />
              </div>
              <div className="form-group">
                <label>Vai trò:</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                >
                  <option value="user">Khách hàng</option>
                  <option value="staff">Nhân viên</option>
                  <option value="manager">Quản lý</option>
                  <option value="admin">Quản trị viên</option>
                </select>
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  />
                  {' '}Hoạt động
                </label>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? 'Đang xử lý...' : 'Cập nhật'}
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

export default ManageUsers;

