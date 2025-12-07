import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdminCombos,
  createCombo,
  updateCombo,
  deleteCombo,
} from '../../store/slices/adminSlice';
import api from '../../api/axios';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatMoney } from '../../utils/formatMoney';
import './Admin.css';

const ManageCombos = () => {
  const dispatch = useDispatch();
  const { combos, combosPagination, loading } = useSelector(state => state.admin);
  const [dishes, setDishes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    current_price: '',
    items: [],
  });

  // Load ngay khi component mount hoặc khi search/page thay đổi
  useEffect(() => {
    dispatch(getAdminCombos({ page, limit: 20, search }));
  }, [dispatch, page, search]);

  // Load dishes một lần khi component mount
  useEffect(() => {
    if (dishes.length === 0) {
      api.get('/dishes').then(res => setDishes(res.data));
    }
  }, [dishes.length]);

  // Debounce search - reset về trang 1 khi search thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [search]);

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { dish_id: '', quantity: 1 }],
    });
  };

  const handleRemoveItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = field === 'quantity' ? parseInt(value) : value;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const comboData = {
      ...formData,
      current_price: parseFloat(formData.current_price),
    };

    if (editingCombo) {
      await dispatch(updateCombo({ id: editingCombo.id, ...comboData }));
    } else {
      await dispatch(createCombo(comboData));
    }

    setShowModal(false);
    setEditingCombo(null);
    setFormData({ code: '', name: '', description: '', current_price: '', items: [] });
    dispatch(getAdminCombos({ page, limit: 20, search }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa combo này?')) {
      await dispatch(deleteCombo(id));
      dispatch(getAdminCombos({ page, limit: 20, search }));
    }
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Quản lý combo</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Thêm combo mới
        </button>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="form-group">
          <label>Tìm kiếm:</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc mã combo..."
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách combo..." />
      ) : (
        <div className="card">
          {combos.length === 0 ? (
            <p>Chưa có combo nào. Hãy thêm combo mới.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên combo</th>
                  <th>Mô tả</th>
                  <th>Giá</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {combos.map((combo) => (
                <tr key={combo.id}>
                  <td>{combo.code}</td>
                  <td>{combo.name}</td>
                  <td>{combo.description || '-'}</td>
                  <td>{formatMoney(combo.current_price)}</td>
                  <td>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(combo.id)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          )}
          {combosPagination && (
            <Pagination
              pagination={combosPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Thêm combo mới</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã combo *:</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Tên combo *:</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
              <div className="form-group">
                <label>Giá *:</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={formData.current_price}
                  onChange={(e) => setFormData({ ...formData, current_price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Món ăn trong combo:</label>
                {formData.items.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <select
                      value={item.dish_id}
                      onChange={(e) => handleItemChange(index, 'dish_id', e.target.value)}
                      required
                      style={{ flex: 1 }}
                    >
                      <option value="">Chọn món</option>
                      {dishes.map(dish => (
                        <option key={dish.id} value={dish.id}>
                          {dish.name} - {formatMoney(dish.current_price)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      placeholder="Số lượng"
                      style={{ width: '100px' }}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleRemoveItem(index)}
                    >
                      Xóa
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddItem}
                  style={{ marginTop: '10px' }}
                >
                  Thêm món
                </button>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success">
                  Tạo mới
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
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

export default ManageCombos;

