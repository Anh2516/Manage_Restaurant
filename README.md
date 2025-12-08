# Hệ thống quản lý nhà hàng

Hệ thống quản lý nhà hàng được xây dựng với ReactJS, Redux, Express và MySQL.

## Tính năng

1. **Đăng ký/Đăng nhập**: Hệ thống xác thực người dùng với JWT
2. **Đặt bàn**: Quản lý đặt bàn cho khách hàng
3. **Đặt món**: Nhận order món ăn và combo từ khách hàng
4. **Thanh toán**: Xử lý thanh toán và in hóa đơn
5. **Thống kê**: Xem báo cáo doanh thu, số lượng món đã bán, số khách hàng
6. **Nhập hàng**: Quản lý nhập hàng và tồn kho

## Công nghệ sử dụng

### Frontend
- React 18
- Redux Toolkit
- React Router DOM
- Axios

### Backend
- Node.js
- Express
- MySQL2
- bcryptjs (mã hóa mật khẩu)
- jsonwebtoken (JWT authentication)

## Cài đặt

### Yêu cầu
- Node.js (v14 trở lên)
- MySQL (v5.7 trở lên)
- npm hoặc yarn

### Bước 1: Cài đặt dependencies

```bash
npm run install-all
```

Hoặc cài đặt riêng:

```bash
# Cài đặt dependencies cho root
npm install

# Cài đặt dependencies cho backend
cd backend
npm install

# Cài đặt dependencies cho frontend
cd ../frontend
npm install
```

### Bước 2: Cấu hình database

1. Tạo file `.env` trong thư mục `backend` từ file `.env.example`:

```bash
cd backend
cp .env.example .env
```

2. Chỉnh sửa file `.env` với thông tin database của bạn:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=restaurant_db
PORT=5000
```

3. Tạo database và import schema:

```bash
mysql -u root -p < database/schema.sql
```

Hoặc mở MySQL và chạy file `database/schema.sql`

### Bước 2.5: Cấu hình Frontend (Quan trọng!)

**Lưu ý:** Nếu gặp lỗi `allowedHosts` khi chạy `npm start`, bạn cần tạo file `.env` trong thư mục `frontend`:

**Cách 1: Sử dụng script tự động (Khuyến nghị)**
```bash
cd frontend
npm run setup-env
```

**Cách 2: Tạo thủ công**
Tạo file `.env` trong thư mục `frontend` với nội dung:
```
DANGEROUSLY_DISABLE_HOST_CHECK=true
PORT=3000
```

File `.env` này sẽ khắc phục lỗi webpack-dev-server khi clone project về máy khác.

### Bước 3: Chạy ứng dụng

#### Chạy cả backend và frontend cùng lúc:

```bash
npm run dev
```

#### Hoặc chạy riêng:

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm start
```

Ứng dụng sẽ chạy tại:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Cấu trúc dự án

```
Manage_restaurant/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── routes/
│   │   ├── tables.js
│   │   ├── customers.js
│   │   ├── dishes.js
│   │   ├── combos.js
│   │   ├── reservations.js
│   │   ├── orders.js
│   │   ├── payments.js
│   │   ├── statistics.js
│   │   └── inventory.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   └── index.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── database/
│   └── schema.sql
└── package.json
```

## Sử dụng

### 0. Đăng ký/Đăng nhập

**Đăng ký:**
- Truy cập `/register`
- Điền thông tin: tên đăng nhập, email, mật khẩu, họ tên, vai trò
- Hệ thống sẽ tự động đăng nhập sau khi đăng ký thành công

**Đăng nhập:**
- Truy cập `/login`
- Nhập tên đăng nhập (hoặc email) và mật khẩu
- Token sẽ được lưu tự động và sử dụng cho các request tiếp theo

**Lưu ý:** Tất cả các trang chính đều yêu cầu đăng nhập. Nếu chưa đăng nhập, bạn sẽ được chuyển hướng đến trang đăng nhập.

### 1. Đặt bàn
- Chọn chức năng "Đặt bàn"
- Nhập ngày, giờ và số lượng khách
- Chọn bàn trống
- Tìm kiếm hoặc tạo khách hàng mới
- Xác nhận đặt bàn

### 2. Đặt món
- Chọn chức năng "Đặt món"
- Chọn bàn
- Tìm kiếm món ăn hoặc combo
- Thêm vào order với số lượng
- Xác nhận đặt món

### 3. Thanh toán
- Chọn chức năng "Thanh toán"
- Chọn bàn
- Xem và chỉnh sửa hóa đơn (nếu cần)
- Chọn phương thức thanh toán
- Xác nhận thanh toán và in hóa đơn

### 4. Thống kê
- Chọn chức năng "Thống kê"
- Chọn khoảng thời gian
- Xem các báo cáo:
  - Tổng doanh thu
  - Số lượng khách hàng
  - Số lượng món ăn đã bán
  - Số lượng combo đã bán

### 5. Nhập hàng
- Chọn chức năng "Nhập hàng"
- Tìm kiếm món ăn
- Nhập số lượng và giá nhập
- Xác nhận nhập hàng (tự động cập nhật tồn kho)

## Lưu ý

- Khi thanh toán, hệ thống sẽ tự động trừ tồn kho
- Mỗi combo có thể chứa nhiều món ăn
- Khi trừ tồn kho cho combo, sẽ trừ theo số lượng món trong combo
- Hóa đơn có thể in trực tiếp từ trình duyệt

## Phát triển thêm

- Thêm module quản lý nhân viên
- Thêm module quản lý menu động
- Thêm báo cáo chi tiết hơn
- Thêm tính năng đặt bàn online
- Tích hợp thanh toán online

