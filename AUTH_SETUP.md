# Hướng dẫn thiết lập Authentication

## Tạo User Admin

Sau khi import database schema, bạn có thể tạo user admin bằng một trong các cách sau:

### Cách 1: Đăng ký qua giao diện (Khuyến nghị)

1. Chạy ứng dụng
2. Truy cập http://localhost:3000/register
3. Điền thông tin:
   - Username: admin
   - Email: admin@restaurant.com
   - Password: (mật khẩu bạn muốn)
   - Full name: Quản trị viên
   - Role: Quản trị viên
4. Click "Đăng ký"

### Cách 2: Sử dụng script tự động (Khuyến nghị)

1. Đảm bảo đã cấu hình database trong `backend/.env`
2. Chạy script:
```bash
cd backend
node scripts/createAdmin.js
```

Script sẽ tự động tạo user admin với:
- Username: `admin`
- Password: `admin123`
- Email: `admin@restaurant.com`
- Role: `admin`

**Lưu ý:** Đổi mật khẩu sau khi đăng nhập lần đầu!

### Cách 3: Sử dụng API trực tiếp

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@restaurant.com",
    "password": "admin123",
    "full_name": "Quản trị viên",
    "role": "admin"
  }'
```

## Cấu hình JWT Secret

Trong file `backend/.env`, thêm hoặc cập nhật:

```
JWT_SECRET=your-very-secret-key-change-in-production
```

**Lưu ý:** Đổi secret key này trong môi trường production!

## Vai trò (Roles)

- **admin**: Quản trị viên - có quyền cao nhất
- **manager**: Quản lý - quản lý nhà hàng
- **staff**: Nhân viên - quyền cơ bản

## Bảo mật

- Mật khẩu được hash bằng bcrypt với salt rounds = 10
- Token JWT có thời hạn 7 ngày
- Tất cả các routes (trừ /auth) đều yêu cầu authentication
- Token được lưu trong localStorage và tự động thêm vào headers

