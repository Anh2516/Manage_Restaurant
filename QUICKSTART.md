# Hướng dẫn cài đặt nhanh

## Bước 1: Cài đặt MySQL

Đảm bảo MySQL đã được cài đặt và đang chạy.

## Bước 2: Tạo database

Mở MySQL và chạy lệnh:

```bash
mysql -u root -p < database/schema.sql
```

Hoặc mở MySQL Workbench và import file `database/schema.sql`

## Bước 3: Cấu hình backend

1. Vào thư mục `backend`
2. Tạo file `.env` (copy từ `.env.example` nếu có)
3. Cập nhật thông tin database:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=restaurant_db
PORT=5000
```

## Bước 4: Cài đặt dependencies

Từ thư mục gốc:

```bash
npm run install-all
```

Hoặc sử dụng script setup tự động (bao gồm cả tạo file .env cho frontend):

```bash
npm run setup
```

## Bước 4.5: Cấu hình Frontend (Nếu gặp lỗi allowedHosts)

Nếu gặp lỗi `allowedHosts` khi chạy frontend, chạy lệnh sau:

```bash
cd frontend
npm run setup-env
```

Hoặc tạo thủ công file `.env` trong thư mục `frontend` với nội dung:
```
DANGEROUSLY_DISABLE_HOST_CHECK=true
PORT=3000
```

## Bước 5: Chạy ứng dụng

```bash
npm run dev
```

Hoặc chạy riêng:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

## Truy cập

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Tạo tài khoản admin

Sau khi chạy ứng dụng, bạn cần tạo tài khoản để đăng nhập:

**Cách 1: Đăng ký qua giao diện**
- Truy cập http://localhost:3000/register
- Điền thông tin và đăng ký

**Cách 2: Sử dụng script (nhanh hơn)**
```bash
cd backend
node scripts/createAdmin.js
```

Sau đó đăng nhập với:
- Username: `admin`
- Password: `admin123`

## Dữ liệu mẫu

Sau khi import schema, hệ thống đã có sẵn:
- 5 bàn (T001 - T005)
- 6 món ăn mẫu
- 2 combo mẫu
- Tồn kho mẫu

Bạn có thể bắt đầu sử dụng ngay!

