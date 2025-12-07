import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdminDishes,
  createDish,
  updateDish,
  deleteDish,
  toggleDishActive,
} from '../../store/slices/adminSlice';
import Pagination from '../../components/Pagination';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../api/axios';
import { formatMoney } from '../../utils/formatMoney';
import './Admin.css';

const ManageDishes = () => {
  const dispatch = useDispatch();
  const { dishes, dishesPagination, loading } = useSelector(state => state.admin);

  const [showModal, setShowModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [formData, setFormData] = useState({
    code: '',
    category: '',
    name: '',
    description: '',
    current_price: '',
    image_url: '',
    is_active: true,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageInputType, setImageInputType] = useState('file'); // 'file' or 'url'

  // Load ngay khi component mount hoặc khi search/filter/page thay đổi
  useEffect(() => {
    dispatch(getAdminDishes({ page, limit: 20, search, category }));
  }, [dispatch, page, search, category]);

  // Debounce search - reset về trang 1 khi search/filter thay đổi
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [search, category]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
      alert('Vui lòng chọn file ảnh');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước file không được vượt quá 5MB');
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post('/admin/dishes/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setFormData({ ...formData, image_url: response.data.image_url });
      setImagePreview(`http://localhost:5000${response.data.image_url}?t=${Date.now()}`);
    } catch (error) {
      alert('Lỗi upload ảnh: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageUrlChange = (e) => {
    const url = e.target.value;
    setFormData({ ...formData, image_url: url });
    if (url) {
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dishData = {
      ...formData,
      current_price: parseFloat(formData.current_price),
    };

    if (editingDish) {
      await dispatch(updateDish({ id: editingDish.id, ...dishData }));
    } else {
      await dispatch(createDish(dishData));
    }

    setShowModal(false);
    setEditingDish(null);
    setImagePreview(null);
    setImageInputType('file');
    setFormData({
      code: '',
      category: '',
      name: '',
      description: '',
      current_price: '',
      image_url: '',
      is_active: true,
    });
    dispatch(getAdminDishes({ page, limit: 20, search, category }));
  };

  const handleEdit = (dish) => {
    setEditingDish(dish);
    setFormData({
      code: dish.code,
      category: dish.category,
      name: dish.name,
      description: dish.description || '',
      current_price: dish.current_price,
      image_url: dish.image_url || '',
      is_active: dish.is_active !== undefined ? dish.is_active : true,
    });
    if (dish.image_url) {
      // Kiểm tra xem là URL hay đường dẫn local
      if (dish.image_url.startsWith('http://') || dish.image_url.startsWith('https://')) {
        setImagePreview(dish.image_url);
        setImageInputType('url');
      } else {
        setImagePreview(`http://localhost:5000${dish.image_url}?t=${Date.now()}`);
        setImageInputType('file');
      }
    } else {
      setImagePreview(null);
      setImageInputType('file');
    }
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa món ăn này?')) {
      await dispatch(deleteDish(id));
      dispatch(getAdminDishes({ page, limit: 20, search, category }));
    }
  };

  const handleToggleActive = async (id) => {
    await dispatch(toggleDishActive(id));
    // Reload để đảm bảo dữ liệu được cập nhật
    dispatch(getAdminDishes({ page, limit: 20, search, category }));
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDish(null);
    setImagePreview(null);
    setImageInputType('file');
    setFormData({
      code: '',
      category: '',
      name: '',
      description: '',
      current_price: '',
      image_url: '',
      is_active: true,
    });
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Quản lý món ăn</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Thêm món ăn mới
        </button>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Tìm kiếm:</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc mã..."
            />
          </div>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label>Loại món:</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Lọc theo loại..."
            />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Đang tải danh sách món ăn..." />
      ) : (
        <div className="card">
          {dishes.length === 0 ? (
            <p>Chưa có món ăn nào. Hãy thêm món ăn mới.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Ảnh</th>
                  <th>Mã</th>
                  <th>Loại</th>
                  <th>Tên món</th>
                  <th>Mô tả</th>
                  <th>Giá</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {dishes.map((dish) => (
                <tr key={dish.id}>
                  <td>
                    {dish.image_url ? (
                      <>
                        <img
                          src={dish.image_url.startsWith('http://') || dish.image_url.startsWith('https://') 
                            ? dish.image_url 
                            : `http://localhost:5000${dish.image_url}?t=${dish.updated_at || Date.now()}`}
                          alt={dish.name}
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) {
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                        <div style={{ width: '60px', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '4px', display: 'none', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '12px', color: '#999' }}>No image</span>
                        </div>
                      </>
                    ) : (
                      <div style={{ width: '60px', height: '60px', backgroundColor: '#f0f0f0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '12px', color: '#999' }}>No image</span>
                      </div>
                    )}
                  </td>
                  <td>{dish.code}</td>
                  <td>{dish.category}</td>
                  <td>{dish.name}</td>
                  <td>{dish.description || '-'}</td>
                  <td>{formatMoney(dish.current_price)}</td>
                  <td>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: dish.is_active ? '#28a745' : '#dc3545',
                        color: 'white',
                        fontSize: '12px',
                      }}
                    >
                      {dish.is_active ? 'Hiển thị' : 'Ẩn'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleEdit(dish)}
                      style={{ marginRight: '5px', marginBottom: '5px' }}
                    >
                      Sửa
                    </button>
                    <button
                      className={dish.is_active ? "btn btn-warning" : "btn btn-success"}
                      onClick={() => handleToggleActive(dish.id)}
                      style={{ marginRight: '5px', marginBottom: '5px' }}
                    >
                      {dish.is_active ? 'Ẩn' : 'Hiện'}
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(dish.id)}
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
          {dishesPagination && (
            <Pagination
              pagination={dishesPagination}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingDish ? 'Sửa món ăn' : 'Thêm món ăn mới'}</h2>
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Mã món ăn *:</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  disabled={!!editingDish}
                />
              </div>
              <div className="form-group">
                <label>Loại món *:</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Tên món *:</label>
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
                <label>Ảnh món ăn:</label>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ marginRight: '15px', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      value="file"
                      checked={imageInputType === 'file'}
                      onChange={(e) => {
                        setImageInputType(e.target.value);
                        setFormData({ ...formData, image_url: '' });
                        setImagePreview(null);
                      }}
                    />
                    {' '}Upload file
                  </label>
                  <label style={{ cursor: 'pointer' }}>
                    <input
                      type="radio"
                      value="url"
                      checked={imageInputType === 'url'}
                      onChange={(e) => {
                        setImageInputType(e.target.value);
                        setFormData({ ...formData, image_url: '' });
                        setImagePreview(null);
                      }}
                    />
                    {' '}Nhập URL
                  </label>
                </div>
                {imageInputType === 'file' ? (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                    />
                    {uploadingImage && <p style={{ color: '#666', fontSize: '14px' }}>Đang upload...</p>}
                  </>
                ) : (
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={handleImageUrlChange}
                    placeholder="https://example.com/image.jpg"
                    style={{ width: '100%' }}
                  />
                )}
                {imagePreview && (
                  <div style={{ marginTop: '10px' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{ maxWidth: '200px', maxHeight: '200px', borderRadius: '4px', border: '1px solid #ddd' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        alert('Không thể tải ảnh. Vui lòng kiểm tra lại URL.');
                      }}
                    />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button type="submit" className="btn btn-success">
                  {editingDish ? 'Cập nhật' : 'Tạo mới'}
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

export default ManageDishes;

