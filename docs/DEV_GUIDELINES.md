# Quy Chuẩn Code cho Dự Án Ứng Dụng Đặt Món Ăn

## 1. Cấu Trúc Thư Mục

DATT-HDIT-TEAM3/
├── backend/                       # Thư mục chính chứa mã nguồn backend
│   ├── app/                       # Logic nghiệp vụ chính của ứng dụng
│   │   ├── Http/                   
│   │   │   └─── Controllers/      # Chứa tất cả các Controller điều phối logic
│   │   ├── Models/                # Các Model kết nối với DB
│   │   └── Providers/             # Đăng ký các service provider
│   ├── bootstrap/                 # Khởi tạo và cấu hình ứng dụng
│   ├── config/                    # Các file cấu hình (mail, queue, database,...)
│   ├── database/                  # Quản lý cơ sở dữ liệu
│   │   ├── factories/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── public/                    # Entry point của ứng dụng (index.php), ảnh upload
│   ├── resources/                 # Tài nguyên như views (Blade), ngôn ngữ, và file frontend nếu có
│   │   ├── views/
│   │   ├── js/
│   │   └── css/
│   ├── routes/
│   │   ├── api.php                # Khai báo route cho API
│   │   └── web.php                # Route giao diện người dùng (nếu có)
│   ├── storage/
│   │   ├── app/                   # Lưu file upload (ảnh món ăn,...)
│   │   ├── framework/             # Cache và session
│   │   └── logs/                  # Log hệ thống
│   ├── tests/                     # Unit và Feature test
│   ├── .env                       # Biến môi trường (cần bảo mật)
│   ├── .env.example               # Mẫu file .env cho dev
│   ├── .gitignore                 # Bỏ qua file không đẩy lên Git
│   ├── artisan                    # Command line cho Laravel
│   ├── composer.json              # Quản lý package PHP
│   └── README.md                  # Tài liệu hướng dẫn backend
│
├── frontend/                      # Thư mục frontend 
│
└── docs/                          # Tài liệu nội bộ (file `.md`, ERD, API, hướng dẫn cài đặt,...)

## 2. Quy Tắc Đặt Tên

### 2.1. Đặt Tên Biến

- Sử dụng **camelCase** cho tên biến.
- Tên biến phải rõ ràng, mô tả đúng mục đích.
- Ví dụ:
  ```php
  $tableId = 1;
  $totalAmount = 150000;
  ```

### 2.2. Đặt Tên Hàm

- Sử dụng **camelCase** cho tên hàm.
- Tên hàm phải là động từ, mô tả hành động.
- Mỗi hàm phải có mô tả
- Ví dụ:
  ```php
  public function createOrder($data) { ... }
  ```

### 2.3. Đặt Tên Hằng Số

- Sử dụng **UPPER_CASE_WITH_UNDERSCORE** cho hằng số.
- Tên biến phải rõ ràng, mô tả đúng mục đích.
- Ví dụ: MAX_TOPPING, DEFAULT_ROLE.

### 2.4. Đặt tên file.

- Sử dụng **PascalCase** cho tên file.
- Ví dụ: OrderController.php.

### 2.5. Đặt tên lớp.

- Sử dụng **PascalCase** cho tên cho lớp.
- Mỗi class trong một file.
- Tên class trùng với tên file.
- Ví dụ: OrderController, MenuItem, UserService.

## 3. Quy Tắc Git

### 3.1. Tên Nhánh Git

- Cấu trúc: `[loại]/[Mô tả ngắn gọn]`.
- Sử dụng **kebab-case** cho tên nhánh.
- Nhánh được chia thành các loại:
  - **feature/**: Tính năng mới (ví dụ: `feature/order-placement`).
  - **bugfix/**: Sửa lỗi (ví dụ: `bugfix/order-status-update`).
- Ví dụ:
  ```
  feature/customer-order-api
  bugfix/menu-item-validation
  ```

### 3.2. Lệnh Commit

- Commit message sử dụng tiếng Anh, bắt đầu bằng động từ dạng nguyên thể, mô tả ngắn gọn hành động.
- Cấu trúc: `[Loại]: [Mô tả ngắn gọn]`.
- Loại:
  - `feat`: Tính năng mới.
  - `fix`: Sửa lỗi.
  - `docs`: Cập nhật tài liệu.
  - `refactor`: Tái cấu trúc mã.
  - `test`: Thêm/sửa test.
- Ví dụ:
  ```
  feat: add order placement API
  fix: resolve menu item validation error
  docs: update API documentation for payment
  ```

## 4. Môi Trường Phát Triển

- Laravel: 12
- XAMPP: 8.2.12
- PHP: 8.2.28 
- Composer: v2.8.9