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
        status ENUM('available', 'reserved', 'occupied') DEFAULT 'available',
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
        role ENUM('admin', 'user') DEFAULT 'user',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    -- Insert dữ liệu mẫu
    -- Bàn: 15 bàn, tất cả đều trống
    INSERT INTO tables (code, name, max_capacity, description, status) VALUES
    ('T001', 'Bàn 1', 4, 'Bàn gần cửa sổ, view đẹp', 'available'),
    ('T002', 'Bàn 2', 6, 'Bàn ở giữa nhà hàng, không gian rộng', 'available'),
    ('T003', 'Bàn 3', 2, 'Bàn nhỏ cho 2 người, lãng mạn', 'available'),
    ('T004', 'Bàn 4', 8, 'Bàn lớn cho nhóm, phù hợp tiệc', 'available'),
    ('T005', 'Bàn 5', 4, 'Bàn ở góc, yên tĩnh', 'available'),
    ('T006', 'Bàn 6', 10, 'Bàn VIP, phòng riêng', 'available'),
    ('T007', 'Bàn 7', 4, 'Bàn ngoài trời', 'available'),
    ('T008', 'Bàn 8', 6, 'Bàn gần quầy bar', 'available'),
    ('T009', 'Bàn 9', 4, 'Bàn view sân vườn', 'available'),
    ('T010', 'Bàn 10', 6, 'Bàn khu vực yên tĩnh', 'available'),
    ('T011', 'Bàn 11', 2, 'Bàn cho cặp đôi', 'available'),
    ('T012', 'Bàn 12', 8, 'Bàn phòng lớn', 'available'),
    ('T013', 'Bàn 13', 4, 'Bàn gần cửa chính', 'available'),
    ('T014', 'Bàn 14', 6, 'Bàn khu vực trung tâm', 'available'),
    ('T015', 'Bàn 15', 12, 'Bàn tiệc lớn', 'available');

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

    -- Insert khách hàng mẫu (10 khách hàng)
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
    ('KH010', 'Đỗ Thị Lan', '0990123456', 'dothilan@email.com', '741 Đường YZA, Quận 10, TP.HCM');

    -- Insert users mẫu
    -- Lưu ý: Password hash cho 'admin123' - Nên thay đổi password sau khi cài đặt!
    -- Để tạo password hash mới, chạy: node database/create_admin_user.js
    INSERT INTO users (username, email, password, full_name, role, is_active) VALUES
    ('admin', 'admin@restaurant.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Quản trị viên', 'admin', TRUE);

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
    -- 
    -- LƯU Ý: Nên đổi password ngay sau khi cài đặt!

    -- Không có dữ liệu mẫu cho reservations, orders (sẽ được tạo khi sử dụng hệ thống)

    -- Không có hóa đơn mẫu (sẽ được tạo khi thanh toán)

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
    -- 
    -- 9. Nếu bảng tables đã tồn tại và chưa có cột status, chạy:
    -- ALTER TABLE tables ADD COLUMN status ENUM('available', 'reserved', 'occupied') DEFAULT 'available' AFTER description;
    -- UPDATE tables SET status = 'available' WHERE status IS NULL;
    -- 
    -- Lưu ý: MySQL không hỗ trợ "ADD COLUMN IF NOT EXISTS", nên cần kiểm tra thủ công:
    -- SHOW COLUMNS FROM tables LIKE 'status';
    -- Nếu không có kết quả, mới chạy lệnh ALTER TABLE ở trên.
