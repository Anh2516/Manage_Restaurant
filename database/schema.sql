-- Tạo database
CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

-- Bảng Bàn
CREATE TABLE IF NOT EXISTS tables (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    max_capacity INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng Khách hàng
CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng Món ăn
CREATE TABLE IF NOT EXISTS dishes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    current_price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng Combo
CREATE TABLE IF NOT EXISTS combos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    current_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng Combo Items (Món ăn trong combo)
CREATE TABLE IF NOT EXISTS combo_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    combo_id INT NOT NULL,
    dish_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (combo_id) REFERENCES combos(id) ON DELETE CASCADE,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_combo_dish (combo_id, dish_id)
);

-- Bảng Đặt bàn
CREATE TABLE IF NOT EXISTS reservations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_id INT NOT NULL,
    customer_id INT,
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    guest_count INT NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (table_id) REFERENCES tables(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Bảng Order (Phiếu đặt món)
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    reservation_id INT,
    table_id INT NOT NULL,
    customer_id INT,
    order_date DATETIME NOT NULL,
    status ENUM('pending', 'preparing', 'ready', 'served', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE SET NULL,
    FOREIGN KEY (table_id) REFERENCES tables(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Bảng Order Items (Chi tiết món ăn trong order)
CREATE TABLE IF NOT EXISTS order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    dish_id INT,
    combo_id INT,
    item_type ENUM('dish', 'combo') NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE SET NULL,
    FOREIGN KEY (combo_id) REFERENCES combos(id) ON DELETE SET NULL
);

-- Bảng Hóa đơn
CREATE TABLE IF NOT EXISTS invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_code VARCHAR(50) UNIQUE NOT NULL,
    order_id INT NOT NULL,
    table_id INT NOT NULL,
    customer_id INT,
    customer_name VARCHAR(100),
    payment_method ENUM('cash', 'transfer') NOT NULL,
    status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_date DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (table_id) REFERENCES tables(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

-- Bảng Tồn kho (Inventory)
CREATE TABLE IF NOT EXISTS inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dish_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dish (dish_id)
);

-- Bảng Nhập hàng (Import)
CREATE TABLE IF NOT EXISTS imports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dish_id INT NOT NULL,
    quantity INT NOT NULL,
    import_price DECIMAL(10, 2) NOT NULL,
    import_date DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dish_id) REFERENCES dishes(id)
);

-- Bảng Người dùng (Users)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role ENUM('admin', 'staff', 'manager', 'user') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert dữ liệu mẫu
INSERT INTO tables (code, name, max_capacity, description) VALUES
('T001', 'Bàn 1', 4, 'Bàn gần cửa sổ, view đẹp'),
('T002', 'Bàn 2', 6, 'Bàn ở giữa nhà hàng, không gian rộng'),
('T003', 'Bàn 3', 2, 'Bàn nhỏ cho 2 người, lãng mạn'),
('T004', 'Bàn 4', 8, 'Bàn lớn cho nhóm, phù hợp tiệc'),
('T005', 'Bàn 5', 4, 'Bàn ở góc, yên tĩnh'),
('T006', 'Bàn 6', 10, 'Bàn VIP, phòng riêng'),
('T007', 'Bàn 7', 4, 'Bàn ngoài trời'),
('T008', 'Bàn 8', 6, 'Bàn gần quầy bar'),
('T009', 'Bàn 9', 4, 'Bàn view sân vườn'),
('T010', 'Bàn 10', 6, 'Bàn khu vực yên tĩnh'),
('T011', 'Bàn 11', 2, 'Bàn cho cặp đôi'),
('T012', 'Bàn 12', 8, 'Bàn phòng lớn'),
('T013', 'Bàn 13', 4, 'Bàn gần cửa chính'),
('T014', 'Bàn 14', 6, 'Bàn khu vực trung tâm'),
('T015', 'Bàn 15', 12, 'Bàn tiệc lớn'),
('T016', 'Bàn 16', 4, 'Bàn góc yên tĩnh'),
('T017', 'Bàn 17', 6, 'Bàn view thành phố'),
('T018', 'Bàn 18', 8, 'Bàn phòng riêng VIP'),
('T019', 'Bàn 19', 4, 'Bàn ngoài hiên'),
('T020', 'Bàn 20', 6, 'Bàn khu vực mát mẻ');

INSERT INTO dishes (code, category, name, description, current_price, image_url, is_active) VALUES
-- Món chính
('D001', 'Món chính', 'Phở Bò', 'Phở bò truyền thống, nước dùng đậm đà', 50000, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400', TRUE),
('D002', 'Món chính', 'Bún Chả', 'Bún chả Hà Nội, thịt nướng thơm lừng', 45000, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', TRUE),
('D003', 'Món chính', 'Cơm Gà', 'Cơm gà nướng, gà tươi ngon', 55000, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', TRUE),
('D004', 'Món chính', 'Bánh Mì', 'Bánh mì thịt nướng, pate, chả lụa', 30000, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', TRUE),
('D005', 'Món chính', 'Bún Bò Huế', 'Bún bò Huế cay nồng, đậm đà', 60000, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', TRUE),
('D006', 'Món chính', 'Cơm Tấm', 'Cơm tấm sườn nướng, bì, chả trứng', 50000, 'https://images.unsplash.com/photo-1546069901-5e9c5c79f78f?w=400', TRUE),
('D007', 'Món chính', 'Bánh Xèo', 'Bánh xèo giòn tan, nhân tôm thịt', 40000, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', TRUE),
('D008', 'Món chính', 'Bún Riêu', 'Bún riêu cua, chua ngọt thanh mát', 45000, 'https://images.unsplash.com/photo-1563379091339-03246963d19a?w=400', TRUE),
-- Đồ uống
('D009', 'Đồ uống', 'Nước ngọt', 'Coca, Pepsi, 7Up, Sprite', 15000, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400', TRUE),
('D010', 'Đồ uống', 'Nước cam', 'Nước cam ép tươi, 100% tự nhiên', 25000, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400', TRUE),
('D011', 'Đồ uống', 'Nước chanh', 'Nước chanh tươi, mát lạnh', 20000, 'https://images.unsplash.com/photo-1523677011787-c91d1bbe2fdc?w=400', TRUE),
('D012', 'Đồ uống', 'Trà đá', 'Trà đá mát lạnh', 10000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', TRUE),
('D013', 'Đồ uống', 'Cà phê đen', 'Cà phê đen đậm đà', 20000, 'https://images.unsplash.com/photo-1514432324605-a81574e5f577?w=400', TRUE),
('D014', 'Đồ uống', 'Cà phê sữa', 'Cà phê sữa đá, ngọt ngào', 25000, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', TRUE),
('D015', 'Đồ uống', 'Sinh tố', 'Sinh tố trái cây tươi, nhiều vị', 30000, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400', TRUE),
('D016', 'Đồ uống', 'Nước dừa', 'Nước dừa tươi, mát lạnh', 25000, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400', TRUE),
-- Tráng miệng
('D017', 'Tráng miệng', 'Chè đậu xanh', 'Chè đậu xanh truyền thống', 20000, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', TRUE),
('D018', 'Tráng miệng', 'Chè thái', 'Chè thái nhiều màu, thơm ngon', 25000, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', TRUE),
('D019', 'Tráng miệng', 'Kem', 'Kem các vị: vani, socola, dâu', 30000, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', TRUE),
('D020', 'Tráng miệng', 'Bánh flan', 'Bánh flan mềm mịn, ngọt ngào', 25000, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', TRUE),
('D021', 'Tráng miệng', 'Chè khúc bạch', 'Chè khúc bạch mát lạnh', 30000, 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400', TRUE),
-- Món phụ
('D022', 'Món phụ', 'Nem rán', 'Nem rán giòn tan, nhân đầy đủ', 35000, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', TRUE),
('D023', 'Món phụ', 'Chả giò', 'Chả giò thơm ngon, giòn rụm', 40000, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400', TRUE),
('D024', 'Món phụ', 'Gỏi cuốn', 'Gỏi cuốn tươi ngon, thanh mát', 30000, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', TRUE);

INSERT INTO combos (code, name, description, current_price) VALUES
('C001', 'Combo 1 người', '1 món chính + 1 đồ uống', 65000),
('C002', 'Combo 2 người', '2 món chính + 2 đồ uống', 120000),
('C003', 'Combo gia đình', '4 món chính + 4 đồ uống + 2 món tráng miệng', 250000),
('C004', 'Combo tiết kiệm', '1 món chính + 1 đồ uống + 1 món tráng miệng', 80000),
('C005', 'Combo VIP', '2 món chính + 2 đồ uống + 2 món tráng miệng + 1 món phụ', 180000);

INSERT INTO combo_items (combo_id, dish_id, quantity) VALUES
-- Combo 1: 1 món chính + 1 đồ uống
(1, 1, 1), -- Phở Bò
(1, 9, 1), -- Nước ngọt
-- Combo 2: 2 món chính + 2 đồ uống
(2, 2, 2), -- 2 Bún Chả
(2, 10, 2), -- 2 Nước cam
-- Combo 3: 4 món chính + 4 đồ uống + 2 món tráng miệng
(3, 1, 1), -- Phở Bò
(3, 2, 1), -- Bún Chả
(3, 3, 1), -- Cơm Gà
(3, 5, 1), -- Bún Bò Huế
(3, 10, 2), -- 2 Nước cam
(3, 11, 2), -- 2 Nước chanh
(3, 17, 1), -- Chè đậu xanh
(3, 18, 1), -- Chè thái
-- Combo 4: 1 món chính + 1 đồ uống + 1 món tráng miệng
(4, 4, 1), -- Bánh Mì
(4, 9, 1), -- Nước ngọt
(4, 19, 1), -- Kem
-- Combo 5: 2 món chính + 2 đồ uống + 2 món tráng miệng + 1 món phụ
(5, 1, 1), -- Phở Bò
(5, 3, 1), -- Cơm Gà
(5, 10, 1), -- Nước cam
(5, 13, 1), -- Cà phê đen
(5, 17, 1), -- Chè đậu xanh
(5, 19, 1), -- Kem
(5, 22, 1); -- Nem rán

INSERT INTO inventory (dish_id, quantity) VALUES
(1, 100),  -- Phở Bò
(2, 100),  -- Bún Chả
(3, 100),  -- Cơm Gà
(4, 150),  -- Bánh Mì
(5, 80),   -- Bún Bò Huế
(6, 120),  -- Cơm Tấm
(7, 90),   -- Bánh Xèo
(8, 100),  -- Bún Riêu
(9, 200),  -- Nước ngọt
(10, 150), -- Nước cam
(11, 150), -- Nước chanh
(12, 300), -- Trà đá
(13, 200), -- Cà phê đen
(14, 200), -- Cà phê sữa
(15, 100), -- Sinh tố
(16, 120), -- Nước dừa
(17, 150), -- Chè đậu xanh
(18, 120), -- Chè thái
(19, 100), -- Kem
(20, 100), -- Bánh flan
(21, 80),  -- Chè khúc bạch
(22, 150), -- Nem rán
(23, 120), -- Chả giò
(24, 100); -- Gỏi cuốn

-- Insert khách hàng mẫu
INSERT INTO customers (code, name, phone, email, address) VALUES
('KH001', 'Nguyễn Văn An', '0901234567', 'nguyenvanan@email.com', '123 Đường ABC, Quận 1, TP.HCM'),
('KH002', 'Trần Thị Bình', '0912345678', 'tranthibinh@email.com', '456 Đường XYZ, Quận 2, TP.HCM'),
('KH003', 'Lê Văn Cường', '0923456789', 'levancuong@email.com', '789 Đường DEF, Quận 3, TP.HCM'),
('KH004', 'Phạm Thị Dung', '0934567890', 'phamthidung@email.com', '321 Đường GHI, Quận 4, TP.HCM'),
('KH005', 'Hoàng Văn Em', '0945678901', 'hoangvanem@email.com', '654 Đường JKL, Quận 5, TP.HCM'),
('KH006', 'Vũ Thị Phương', '0956789012', 'vuthiphuong@email.com', '987 Đường MNO, Quận 6, TP.HCM'),
('KH007', 'Đặng Văn Giang', '0967890123', 'dangvangiang@email.com', '147 Đường PQR, Quận 7, TP.HCM'),
('KH008', 'Bùi Thị Hoa', '0978901234', 'buithihoa@email.com', '258 Đường STU, Quận 8, TP.HCM'),
('KH009', 'Ngô Văn Hùng', '0989012345', 'ngovanhung@email.com', '369 Đường VWX, Quận 9, TP.HCM'),
('KH010', 'Đỗ Thị Lan', '0990123456', 'dothilan@email.com', '741 Đường YZA, Quận 10, TP.HCM'),
('KH011', 'Lý Văn Minh', '0901122334', 'lyvanminh@email.com', '852 Đường BCD, Quận 11, TP.HCM'),
('KH012', 'Võ Thị Nga', '0902233445', 'vothinga@email.com', '963 Đường EFG, Quận 12, TP.HCM'),
('KH013', 'Phan Văn Oanh', '0903344556', 'phanvanoanh@email.com', '159 Đường HIJ, Quận Bình Thạnh, TP.HCM'),
('KH014', 'Trương Thị Phượng', '0904455667', 'truongthiphuong@email.com', '357 Đường KLM, Quận Tân Bình, TP.HCM'),
('KH015', 'Bùi Văn Quang', '0905566778', 'buivanquang@email.com', '468 Đường NOP, Quận Phú Nhuận, TP.HCM'),
('KH016', 'Lê Thị Rạng', '0906677889', 'lethirang@email.com', '579 Đường QRS, Quận Gò Vấp, TP.HCM'),
('KH017', 'Nguyễn Văn Sơn', '0907788990', 'nguyenvanson@email.com', '680 Đường TUV, Quận Bình Tân, TP.HCM'),
('KH018', 'Trần Thị Tuyết', '0908899001', 'tranthituyet@email.com', '791 Đường WXY, Quận Tân Phú, TP.HCM'),
('KH019', 'Phạm Văn Uyên', '0909900112', 'phamvanuyen@email.com', '802 Đường ZAB, Quận Thủ Đức, TP.HCM'),
('KH020', 'Hoàng Thị Vân', '0900011223', 'hoangthivan@email.com', '913 Đường CDE, Quận 7, TP.HCM'),
('KH021', 'Vũ Văn Xuyên', '0901122334', 'vuvanxuyen@email.com', '124 Đường FGH, Quận 1, TP.HCM'),
('KH022', 'Đặng Thị Yến', '0902233445', 'dangthiyen@email.com', '235 Đường IJK, Quận 2, TP.HCM'),
('KH023', 'Bùi Văn Zũng', '0903344556', 'buivanzung@email.com', '346 Đường LMN, Quận 3, TP.HCM'),
('KH024', 'Ngô Thị Anh', '0904455667', 'ngothianh@email.com', '457 Đường OPQ, Quận 4, TP.HCM'),
('KH025', 'Đỗ Văn Bảo', '0905566778', 'dovanbao@email.com', '568 Đường RST, Quận 5, TP.HCM');

-- Insert users mẫu
-- Lưu ý: Password hash cho 'admin123' - Nên thay đổi password sau khi cài đặt!
-- Để tạo password hash mới, chạy: node database/create_admin_user.js
INSERT INTO users (username, email, password, full_name, role, is_active) VALUES
('admin', 'admin@restaurant.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Quản trị viên', 'admin', TRUE),
('manager', 'manager@restaurant.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Quản lý nhà hàng', 'manager', TRUE),
('staff', 'staff@restaurant.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Nhân viên phục vụ', 'staff', TRUE);

-- ============================================
-- HƯỚNG DẪN TẠO USER ADMIN
-- ============================================
-- Để tạo user admin mới hoặc đổi password:
-- 1. Chạy script: node database/create_admin_user.js để lấy password hash
-- 2. Hoặc đăng ký user mới qua giao diện đăng ký (role sẽ tự động là 'user')
-- 3. Sau đó cập nhật role trong database:
--    UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
-- 4. Hoặc chạy lệnh sau sau khi đã có password hash:
--    INSERT INTO users (username, email, password, full_name, role) VALUES
--    ('admin', 'admin@restaurant.com', 'PASSWORD_HASH_HERE', 'Quản trị viên', 'admin');
--
-- Tài khoản mẫu (password: admin123):
-- - admin@restaurant.com / admin123 (role: admin)
-- - manager@restaurant.com / admin123 (role: manager)
-- - staff@restaurant.com / admin123 (role: staff)
-- 
-- LƯU Ý: Nên đổi password ngay sau khi cài đặt!

-- Insert đặt bàn mẫu (reservations)
INSERT INTO reservations (table_id, customer_id, reservation_date, reservation_time, guest_count, status) VALUES
(1, 1, '2024-01-15', '18:00:00', 4, 'completed'),
(2, 2, '2024-01-15', '19:00:00', 6, 'completed'),
(3, 3, '2024-01-16', '12:00:00', 2, 'completed'),
(4, 4, '2024-01-16', '18:30:00', 8, 'completed'),
(5, 5, '2024-01-17', '19:00:00', 4, 'completed'),
(6, 6, '2024-01-17', '20:00:00', 10, 'completed'),
(7, 7, '2024-01-18', '12:30:00', 4, 'completed'),
(8, 8, '2024-01-18', '18:00:00', 6, 'completed'),
(9, 9, '2024-01-19', '19:30:00', 4, 'completed'),
(10, 10, '2024-01-19', '20:00:00', 6, 'completed'),
(11, 11, '2024-01-20', '12:00:00', 2, 'confirmed'),
(12, 12, '2024-01-20', '18:00:00', 8, 'confirmed'),
(13, 13, '2024-01-21', '19:00:00', 4, 'pending'),
(14, 14, '2024-01-21', '20:00:00', 6, 'pending'),
(15, 15, '2024-01-22', '18:30:00', 12, 'pending'),
(1, 16, '2024-01-22', '19:00:00', 4, 'pending'),
(2, 17, '2024-01-23', '12:00:00', 6, 'pending'),
(3, 18, '2024-01-23', '18:00:00', 2, 'pending'),
(4, 19, '2024-01-24', '19:30:00', 8, 'pending'),
(5, 20, '2024-01-24', '20:00:00', 4, 'pending');

-- Insert đơn hàng mẫu (orders)
INSERT INTO orders (reservation_id, table_id, customer_id, order_date, status, total_amount) VALUES
(1, 1, 1, '2024-01-15 18:15:00', 'served', 250000),
(2, 2, 2, '2024-01-15 19:10:00', 'served', 450000),
(3, 3, 3, '2024-01-16 12:05:00', 'served', 120000),
(4, 4, 4, '2024-01-16 18:45:00', 'served', 680000),
(5, 5, 5, '2024-01-17 19:15:00', 'served', 320000),
(6, 6, 6, '2024-01-17 20:10:00', 'served', 950000),
(7, 7, 7, '2024-01-18 12:35:00', 'served', 280000),
(8, 8, 8, '2024-01-18 18:20:00', 'served', 420000),
(9, 9, 9, '2024-01-19 19:45:00', 'served', 310000),
(10, 10, 10, '2024-01-19 20:15:00', 'served', 480000),
(11, 11, 11, '2024-01-20 12:10:00', 'ready', 150000),
(12, 12, 12, '2024-01-20 18:20:00', 'preparing', 720000),
(13, 13, 13, '2024-01-21 19:10:00', 'preparing', 290000),
(14, 14, 14, '2024-01-21 20:05:00', 'pending', 510000),
(15, 15, 15, '2024-01-22 18:45:00', 'pending', 1200000),
(16, 1, 16, '2024-01-22 19:20:00', 'pending', 270000),
(17, 2, 17, '2024-01-23 12:15:00', 'pending', 440000),
(18, 3, 18, '2024-01-23 18:10:00', 'pending', 130000),
(19, 4, 19, '2024-01-24 19:50:00', 'pending', 690000),
(20, 5, 20, '2024-01-24 20:20:00', 'pending', 330000),
(NULL, 6, NULL, '2024-01-15 18:30:00', 'served', 180000),
(NULL, 7, NULL, '2024-01-16 19:00:00', 'served', 220000),
(NULL, 8, NULL, '2024-01-17 12:20:00', 'served', 160000),
(NULL, 9, NULL, '2024-01-18 18:40:00', 'served', 240000),
(NULL, 10, NULL, '2024-01-19 19:20:00', 'served', 190000);

-- Insert chi tiết đơn hàng mẫu (order_items)
INSERT INTO order_items (order_id, dish_id, combo_id, item_type, quantity, unit_price, subtotal) VALUES
-- Order 1 (Bàn 1, KH001)
(1, 1, NULL, 'dish', 2, 50000, 100000),
(1, 9, NULL, 'dish', 2, 15000, 30000),
(1, 17, NULL, 'dish', 2, 20000, 40000),
(1, NULL, 1, 'combo', 1, 65000, 65000),
-- Order 2 (Bàn 2, KH002)
(2, 2, NULL, 'dish', 3, 45000, 135000),
(2, 3, NULL, 'dish', 2, 55000, 110000),
(2, 10, NULL, 'dish', 5, 25000, 125000),
(2, 18, NULL, 'dish', 2, 25000, 50000),
(2, 22, NULL, 'dish', 1, 35000, 35000),
-- Order 3 (Bàn 3, KH003)
(3, 4, NULL, 'dish', 2, 30000, 60000),
(3, 12, NULL, 'dish', 2, 10000, 20000),
(3, 19, NULL, 'dish', 2, 30000, 60000),
-- Order 4 (Bàn 4, KH004)
(4, 1, NULL, 'dish', 4, 50000, 200000),
(4, 5, NULL, 'dish', 2, 60000, 120000),
(4, 10, NULL, 'dish', 6, 25000, 150000),
(4, 11, NULL, 'dish', 2, 20000, 40000),
(4, 17, NULL, 'dish', 3, 20000, 60000),
(4, 18, NULL, 'dish', 2, 25000, 50000),
(4, 22, NULL, 'dish', 1, 35000, 35000),
-- Order 5 (Bàn 5, KH005)
(5, 3, NULL, 'dish', 2, 55000, 110000),
(5, 6, NULL, 'dish', 1, 50000, 50000),
(5, 13, NULL, 'dish', 2, 20000, 40000),
(5, 14, NULL, 'dish', 2, 25000, 50000),
(5, 20, NULL, 'dish', 1, 25000, 25000),
(5, NULL, 2, 'combo', 1, 120000, 120000),
-- Order 6 (Bàn 6, KH006)
(6, 1, NULL, 'dish', 5, 50000, 250000),
(6, 2, NULL, 'dish', 3, 45000, 135000),
(6, 3, NULL, 'dish', 2, 55000, 110000),
(6, 5, NULL, 'dish', 2, 60000, 120000),
(6, 9, NULL, 'dish', 8, 15000, 120000),
(6, 10, NULL, 'dish', 4, 25000, 100000),
(6, 17, NULL, 'dish', 5, 20000, 100000),
(6, 18, NULL, 'dish', 3, 25000, 75000),
(6, 22, NULL, 'dish', 2, 35000, 70000),
-- Order 7 (Bàn 7, KH007)
(7, 4, NULL, 'dish', 3, 30000, 90000),
(7, 7, NULL, 'dish', 2, 40000, 80000),
(7, 12, NULL, 'dish', 3, 10000, 30000),
(7, 19, NULL, 'dish', 2, 30000, 60000),
(7, 24, NULL, 'dish', 1, 30000, 30000),
-- Order 8 (Bàn 8, KH008)
(8, 2, NULL, 'dish', 4, 45000, 180000),
(8, 6, NULL, 'dish', 2, 50000, 100000),
(8, 10, NULL, 'dish', 4, 25000, 100000),
(8, 18, NULL, 'dish', 2, 25000, 50000),
-- Order 9 (Bàn 9, KH009)
(9, 3, NULL, 'dish', 2, 55000, 110000),
(9, 8, NULL, 'dish', 1, 45000, 45000),
(9, 13, NULL, 'dish', 2, 20000, 40000),
(9, 14, NULL, 'dish', 2, 25000, 50000),
(9, 20, NULL, 'dish', 1, 25000, 25000),
(9, NULL, 4, 'combo', 1, 80000, 80000),
-- Order 10 (Bàn 10, KH010)
(10, 1, NULL, 'dish', 3, 50000, 150000),
(10, 5, NULL, 'dish', 2, 60000, 120000),
(10, 11, NULL, 'dish', 3, 20000, 60000),
(10, 15, NULL, 'dish', 2, 30000, 60000),
(10, 17, NULL, 'dish', 2, 20000, 40000),
(10, 23, NULL, 'dish', 1, 40000, 40000),
-- Order 11 (Bàn 11, KH011)
(11, 4, NULL, 'dish', 2, 30000, 60000),
(11, 12, NULL, 'dish', 2, 10000, 20000),
(11, 19, NULL, 'dish', 2, 30000, 60000),
(11, NULL, 1, 'combo', 1, 65000, 65000),
-- Order 12 (Bàn 12, KH012)
(12, 1, NULL, 'dish', 4, 50000, 200000),
(12, 2, NULL, 'dish', 3, 45000, 135000),
(12, 3, NULL, 'dish', 2, 55000, 110000),
(12, 5, NULL, 'dish', 1, 60000, 60000),
(12, 10, NULL, 'dish', 6, 25000, 150000),
(12, 17, NULL, 'dish', 3, 20000, 60000),
(12, 18, NULL, 'dish', 2, 25000, 50000),
-- Order 13 (Bàn 13, KH013)
(13, 3, NULL, 'dish', 2, 55000, 110000),
(13, 6, NULL, 'dish', 1, 50000, 50000),
(13, 13, NULL, 'dish', 2, 20000, 40000),
(13, 14, NULL, 'dish', 2, 25000, 50000),
(13, 20, NULL, 'dish', 1, 25000, 25000),
-- Order 14 (Bàn 14, KH014)
(14, 1, NULL, 'dish', 4, 50000, 200000),
(14, 5, NULL, 'dish', 2, 60000, 120000),
(14, 10, NULL, 'dish', 5, 25000, 125000),
(14, 11, NULL, 'dish', 1, 20000, 20000),
(14, 17, NULL, 'dish', 2, 20000, 40000),
(14, 22, NULL, 'dish', 1, 35000, 35000),
-- Order 15 (Bàn 15, KH015)
(15, 1, NULL, 'dish', 6, 50000, 300000),
(15, 2, NULL, 'dish', 4, 45000, 180000),
(15, 3, NULL, 'dish', 4, 55000, 220000),
(15, 5, NULL, 'dish', 3, 60000, 180000),
(15, 9, NULL, 'dish', 10, 15000, 150000),
(15, 10, NULL, 'dish', 6, 25000, 150000),
(15, 17, NULL, 'dish', 6, 20000, 120000),
(15, 18, NULL, 'dish', 4, 25000, 100000),
(15, 22, NULL, 'dish', 2, 35000, 70000),
(15, 23, NULL, 'dish', 2, 40000, 80000),
-- Order 16 (Bàn 1, KH016)
(16, 4, NULL, 'dish', 3, 30000, 90000),
(16, 7, NULL, 'dish', 2, 40000, 80000),
(16, 12, NULL, 'dish', 3, 10000, 30000),
(16, 19, NULL, 'dish', 2, 30000, 60000),
(16, 24, NULL, 'dish', 1, 30000, 30000),
-- Order 17 (Bàn 2, KH017)
(17, 2, NULL, 'dish', 4, 45000, 180000),
(17, 6, NULL, 'dish', 2, 50000, 100000),
(17, 10, NULL, 'dish', 4, 25000, 100000),
(17, 18, NULL, 'dish', 2, 25000, 50000),
(17, NULL, 2, 'combo', 1, 120000, 120000),
-- Order 18 (Bàn 3, KH018)
(18, 4, NULL, 'dish', 2, 30000, 60000),
(18, 12, NULL, 'dish', 2, 10000, 20000),
(18, 19, NULL, 'dish', 2, 30000, 60000),
(18, NULL, 1, 'combo', 1, 65000, 65000),
-- Order 19 (Bàn 4, KH019)
(19, 1, NULL, 'dish', 5, 50000, 250000),
(19, 2, NULL, 'dish', 3, 45000, 135000),
(19, 5, NULL, 'dish', 2, 60000, 120000),
(19, 10, NULL, 'dish', 6, 25000, 150000),
(19, 17, NULL, 'dish', 3, 20000, 60000),
(19, 18, NULL, 'dish', 2, 25000, 50000),
(19, 22, NULL, 'dish', 1, 35000, 35000),
-- Order 20 (Bàn 5, KH020)
(20, 3, NULL, 'dish', 3, 55000, 165000),
(20, 6, NULL, 'dish', 1, 50000, 50000),
(20, 13, NULL, 'dish', 2, 20000, 40000),
(20, 14, NULL, 'dish', 2, 25000, 50000),
(20, 20, NULL, 'dish', 1, 25000, 25000),
-- Order 21 (Bàn 6, khách vãng lai)
(21, 1, NULL, 'dish', 2, 50000, 100000),
(21, 9, NULL, 'dish', 2, 15000, 30000),
(21, 17, NULL, 'dish', 2, 20000, 40000),
(21, NULL, 1, 'combo', 1, 65000, 65000),
-- Order 22 (Bàn 7, khách vãng lai)
(22, 4, NULL, 'dish', 3, 30000, 90000),
(22, 12, NULL, 'dish', 3, 10000, 30000),
(22, 19, NULL, 'dish', 2, 30000, 60000),
(22, 24, NULL, 'dish', 1, 30000, 30000),
-- Order 23 (Bàn 8, khách vãng lai)
(23, 2, NULL, 'dish', 2, 45000, 90000),
(23, 6, NULL, 'dish', 1, 50000, 50000),
(23, 10, NULL, 'dish', 2, 25000, 50000),
(23, 18, NULL, 'dish', 1, 25000, 25000),
-- Order 24 (Bàn 9, khách vãng lai)
(24, 3, NULL, 'dish', 2, 55000, 110000),
(24, 8, NULL, 'dish', 1, 45000, 45000),
(24, 13, NULL, 'dish', 2, 20000, 40000),
(24, 20, NULL, 'dish', 1, 25000, 25000),
-- Order 25 (Bàn 10, khách vãng lai)
(25, 1, NULL, 'dish', 3, 50000, 150000),
(25, 11, NULL, 'dish', 2, 20000, 40000),
(25, 15, NULL, 'dish', 1, 30000, 30000),
(25, 17, NULL, 'dish', 1, 20000, 20000);

-- Insert hóa đơn mẫu (invoices)
INSERT INTO invoices (invoice_code, order_id, table_id, customer_id, customer_name, payment_method, status, total_amount, payment_date) VALUES
('INV-1705320900000', 1, 1, 1, 'Nguyễn Văn An', 'cash', 'paid', 250000, '2024-01-15 19:00:00'),
('INV-1705324500000', 2, 2, 2, 'Trần Thị Bình', 'transfer', 'paid', 450000, '2024-01-15 20:00:00'),
('INV-1705386300000', 3, 3, 3, 'Lê Văn Cường', 'cash', 'paid', 120000, '2024-01-16 12:30:00'),
('INV-1705412700000', 4, 4, 4, 'Phạm Thị Dung', 'transfer', 'paid', 680000, '2024-01-16 19:30:00'),
('INV-1705497300000', 5, 5, 5, 'Hoàng Văn Em', 'cash', 'paid', 320000, '2024-01-17 20:00:00'),
('INV-1705502600000', 6, 6, 6, 'Vũ Thị Phương', 'transfer', 'paid', 950000, '2024-01-17 21:00:00'),
('INV-1705568500000', 7, 7, 7, 'Đặng Văn Giang', 'cash', 'paid', 280000, '2024-01-18 13:00:00'),
('INV-1705585200000', 8, 8, 8, 'Bùi Thị Hoa', 'transfer', 'paid', 420000, '2024-01-18 19:00:00'),
('INV-1705671900000', 9, 9, 9, 'Ngô Văn Hùng', 'cash', 'paid', 310000, '2024-01-19 20:00:00'),
('INV-1705675500000', 10, 10, 10, 'Đỗ Thị Lan', 'transfer', 'paid', 480000, '2024-01-19 21:00:00'),
('INV-1705742600000', 11, 11, 11, 'Lý Văn Minh', 'cash', 'pending', 150000, NULL),
('INV-1705765200000', 12, 12, 12, 'Võ Thị Nga', 'transfer', 'pending', 720000, NULL),
('INV-1705852200000', 13, 13, 13, 'Phan Văn Oanh', 'cash', 'pending', 290000, NULL),
('INV-1705856700000', 14, 14, 14, 'Trương Thị Phượng', 'transfer', 'pending', 510000, NULL),
('INV-1705938900000', 15, 15, 15, 'Bùi Văn Quang', 'cash', 'pending', 1200000, NULL),
('INV-1705324900000', 21, 6, NULL, 'Khách vãng lai', 'cash', 'paid', 180000, '2024-01-15 19:00:00'),
('INV-1705388400000', 22, 7, NULL, 'Khách vãng lai', 'cash', 'paid', 220000, '2024-01-16 13:00:00'),
('INV-1705473600000', 23, 8, NULL, 'Khách vãng lai', 'transfer', 'paid', 160000, '2024-01-17 13:00:00'),
('INV-1705586400000', 24, 9, NULL, 'Khách vãng lai', 'cash', 'paid', 240000, '2024-01-18 19:30:00'),
('INV-1705674000000', 25, 10, NULL, 'Khách vãng lai', 'transfer', 'paid', 190000, '2024-01-19 20:00:00');

-- Tạo index để tối ưu query (Composite indexes cho queries phức tạp)
-- Indexes cho reservations
CREATE INDEX idx_reservations_date_time ON reservations(reservation_date, reservation_time);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_customer ON reservations(customer_id);
CREATE INDEX idx_reservations_table ON reservations(table_id);
CREATE INDEX idx_reservations_date_status ON reservations(reservation_date, status);

-- Indexes cho orders
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_table ON orders(table_id);
CREATE INDEX idx_orders_date ON orders(order_date);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_date_status ON orders(order_date, status);

-- Indexes cho dishes
CREATE INDEX idx_dishes_category ON dishes(category);
CREATE INDEX idx_dishes_name ON dishes(name);
CREATE INDEX idx_dishes_code ON dishes(code);
CREATE INDEX idx_dishes_category_name ON dishes(category, name);

-- Indexes cho customers
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_code ON customers(code);
CREATE INDEX idx_customers_name_phone ON customers(name, phone);

-- Indexes cho invoices
CREATE INDEX idx_invoices_date ON invoices(payment_date);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_invoices_payment_method ON invoices(payment_method);
CREATE INDEX idx_invoices_table ON invoices(table_id);
CREATE INDEX idx_invoices_date_method ON invoices(payment_date, payment_method);
CREATE INDEX idx_invoices_order ON invoices(order_id);

-- Indexes cho order_items (tối ưu thống kê)
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_dish ON order_items(dish_id);
CREATE INDEX idx_order_items_combo ON order_items(combo_id);
CREATE INDEX idx_order_items_type ON order_items(item_type);

-- Indexes cho combo_items
CREATE INDEX idx_combo_items_combo ON combo_items(combo_id);
CREATE INDEX idx_combo_items_dish ON combo_items(dish_id);

-- ============================================
-- MIGRATION: Nếu database đã tồn tại
-- ============================================
-- 
-- 1. Nếu bảng dishes đã tồn tại và chưa có cột image_url, chạy:
-- ALTER TABLE dishes ADD COLUMN image_url VARCHAR(255) AFTER current_price;
-- 
-- 2. Nếu bảng dishes đã tồn tại và chưa có cột is_active, chạy:
-- ALTER TABLE dishes ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER image_url;
-- 
-- 3. Nếu bảng orders đã tồn tại và chưa có cột status hoặc chưa có DEFAULT, chạy:
-- ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'preparing', 'ready', 'served', 'cancelled') DEFAULT 'pending';
-- 
-- 4. Nếu bảng orders đã tồn tại nhưng status không có DEFAULT, chạy:
-- ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'pending';
-- 
-- 5. Để đảm bảo tất cả orders hiện tại có status (nếu NULL), chạy:
-- UPDATE orders SET status = 'pending' WHERE status IS NULL;
-- 
-- 6. Nếu bảng invoices đã tồn tại và chưa có cột status, chạy:
-- ALTER TABLE invoices ADD COLUMN status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending' AFTER payment_method;
-- 
-- 7. Nếu bảng invoices đã tồn tại và chưa có cột updated_at, chạy:
-- ALTER TABLE invoices ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;
-- 
-- 8. Nếu bảng invoices đã tồn tại và payment_date là NOT NULL, chạy:
-- ALTER TABLE invoices MODIFY COLUMN payment_date DATETIME NULL;
