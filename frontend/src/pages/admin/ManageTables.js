import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdminTables,
  createTable,
  updateTable,
  deleteTable,
} from '../../store/slices/adminSlice';
import LoadingSpinner from '../../components/LoadingSpinner';
import './Admin.css';

const ManageTables = () => {
  const dispatch = useDispatch();
  const { tables, loading } = useSelector(state => state.admin);

  const [showModal, setShowModal] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    max_capacity: '',
    description: '',
  });

  // Load ngay khi component mount
  useEffect(() => {
    dispatch(getAdminTables());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const tableData = {
      ...formData,
      max_capacity: parseInt(formData.max_capacity),
    };

    if (editingTable) {
      await dispatch(updateTable({ id: editingTable.id, ...tableData }));
    } else {
      await dispatch(createTable(tableData));
    }

    setShowModal(false);
    setEditingTable(null);
    setFormData({ code: '', name: '', max_capacity: '', description: '' });
    dispatch(getAdminTables());
  };

  const handleEdit = (table) => {
    setEditingTable(table);
    setFormData({
      code: table.code,
      name: table.name,
      max_capacity: table.max_capacity,
      description: table.description || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa bàn này?')) {
      await dispatch(deleteTable(id));
      dispatch(getAdminTables());
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTable(null);
    setFormData({ code: '', name: '', max_capacity: '', description: '' });
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Quản lý bàn</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Thêm bàn mới
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách bàn..." />
      ) : (
        <div className="card">
          {tables.length === 0 ? (
            <p>Chưa có bàn nào. Hãy thêm bàn mới.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã bàn</th>
                  <th>Tên bàn</th>
                  <th>Số khách tối đa</th>
                  <th>Mô tả</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {tables.map((table) => (
                  <tr key={table.id}>
                    <td>{table.code}</td>
                    <td>{table.name}</td>
                    <td>{table.max_capacity}</td>
                    <td>{table.description || '-'}</td>
                    <td>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleEdit(table)}
                        style={{ marginRight: '5px' }}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(table.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingTable ? 'Sửa bàn' : 'Thêm bàn mới'}</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã bàn *:</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  disabled={!!editingTable}
                />
              </div>
              <div className="form-group">
                <label>Tên bàn *:</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Số khách tối đa *:</label>
                <input
                  type="number"
                  min="1"
                  value={formData.max_capacity}
                  onChange={(e) => setFormData({ ...formData, max_capacity: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Mô tả:</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success">
                  {editingTable ? 'Cập nhật' : 'Tạo mới'}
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

export default ManageTables;

