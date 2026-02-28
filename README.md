backend/
├─ app/
│  ├─ Console/                    # Nơi khai báo các lệnh artisan tùy chỉnh (chạy thủ công hoặc theo lịch)
│  ├─ Exceptions/                 # Xử lý ngoại lệ toàn hệ thống (Exception Handler, Custom Exception)
│  ├─ Http/
│  │  ├─ Controllers/             # Tầng Controller – nhận request từ FE, gọi service xử lý, trả về JSON
│  │  │  ├─ Admin/                # Controller dành cho khu vực Quản trị (Admin)
│  │  │  │  ├─ DanhMucController.php   # Quản lý danh mục món ăn (CRUD)
│  │  │  │  ├─ NhanVienController.php  # Quản lý nhân viên (CRUD, tìm kiếm, phân trang)
│  │  │  │  └─ ThongKeController.php   # Thống kê - báo cáo cho Admin
│  │  │  ├─ POS/                  # Controller dành cho khu vực Thu ngân (POS)
│  │  │  │  └─ DonHangController.php   # Quản lý đơn hàng tại quầy
│  │  │  ├─ KH/                   # Controller dành cho Khách hàng (Public API, không cần đăng nhập)
│  │  │  │  └─ MonAnController.php    # Hiển thị menu, chi tiết món ăn
│  │  │  └─ System/               # Controller xử lý chức năng hệ thống (auth, upload, qrcode,…)
│  │  │     ├─ Ctaikhoan.php          # Đăng nhập, đăng xuất, xác thực người dùng
│  │  │     ├─ UploadController.php   # Upload ảnh / file
│  │  │     └─ QrCodeController.php   # Sinh mã QR cho bàn hoặc đơn hàng
│  │  ├─ Middleware/              # Middleware kiểm tra, xử lý request trước khi vào controller
│  │  │  ├─ ActivityLogger.php        # Ghi lại hoạt động người dùng (audit log)
│  │  │  ├─ KiemTraPhanQuyen.php     # Kiểm tra quyền truy cập theo vai trò
│  │  │  └─ SessionAuth.php          # Kiểm tra phiên đăng nhập
│  │  ├─ Requests/                # Nơi định nghĩa validate cho từng use-case (Form Request)
│  │  │  ├─ DonHang/                  # Nhóm validate cho chức năng Đơn hàng
│  │  │  │  ├─ TaoDonHangRequest.php         # Validate khi tạo đơn hàng
│  │  │  │  └─ CapNhatTrangThaiRequest.php   # Validate khi cập nhật trạng thái đơn
│  │  │  └─ MonAn/                    # Nhóm validate cho chức năng Món ăn
│  │  │     └─ TaoMonAnRequest.php
│  │  └─ Resources/               # API Resource – định dạng dữ liệu trả về JSON cho FE
│  │     ├─ DonHangResource.php
│  │     ├─ MonAnResource.php
│  │     └─ NhanVienResource.php
│  ├─ Models/                     # Các lớp Eloquent Model tương ứng với bảng DB
│  │  ├─ BanAn.php
│  │  ├─ ChiTietDonHang.php
│  │  ├─ DanhMuc.php
│  │  ├─ DonHang.php
│  │  ├─ MonAn.php
│  │  ├─ NhatKyHoatDong.php
│  │  ├─ TaiKhoan.php
│  │  ├─ User.php
│  │  └─ VaiTro.php
│  ├─ Policies/                   # Định nghĩa quyền thao tác trên từng model (Laravel Policy)
│  │  └─ DonHangPolicy.php
│  ├─ Services/                   # Nơi xử lý nghiệp vụ (business logic) tách khỏi controller
│  │  ├─ DonHangService.php
│  │  ├─ MonAnService.php
│  │  └─ ThongKeService.php
│  ├─ Repositories/               # Tầng truy xuất dữ liệu – gom các query phức tạp (tuỳ chọn)
│  │  ├─ DonHangRepository.php
│  │  └─ MonAnRepository.php
│  ├─ DTOs/                       # Data Transfer Object – gom các tham số filter/tìm kiếm
│  │  ├─ DonHang/
│  │  │  └─ DonHangFilterDTO.php  # Chứa perPage, status, dateRange… để lọc đơn hàng
│  │  └─ MonAn/
│  │     └─ MonAnFilterDTO.php
│  ├─ Events/                     # Sự kiện domain (ví dụ: DonHangDaTao, MonAnHetHang,…)
│  ├─ Listeners/                  # Lắng nghe và xử lý sau sự kiện (ghi log, gửi thông báo,…)
│  ├─ Jobs/                       # Tác vụ nền (Queue) như gửi mail, tính toán nặng
│  ├─ Providers/                  # Service Provider – đăng ký binding, policy, event…
│  │  └─ AppServiceProvider.php
│  └─ Traits/                     # Các trait dùng chung nhiều nơi (vd: ApiResponse, Filterable)
│
├─ bootstrap/                     # Thư mục bootstrap cache của Laravel
├─ config/                        # Tệp cấu hình (database, mail, queue, logging,…)
│  └─ cors.php
├─ database/
│  ├─ factories/                  # Factory tạo dữ liệu mẫu cho test
│  ├─ migrations/                 # Các file migration tạo bảng, khóa ngoại
│  └─ seeders/                    # File seed dữ liệu mẫu (quyền, tài khoản admin,…)
│     └─ DatabaseSeeder.php
├─ docs/                          # Tài liệu API, hướng dẫn sử dụng/triển khai (OpenAPI/Insomnia)
│  ├─ openapi.yaml
│  └─ README.md
├─ public/                        # File public (index.php, ảnh QR code, favicon,…)
├─ resources/
│  └─ views/                      # Blade template (nếu có gửi email hoặc giao diện server render)
├─ routes/
│  ├─ api.php                     # Khai báo route API (chia theo prefix, middleware)
│  ├─ web.php                     # Route web truyền thống (nếu có)
│  └─ channels.php                # Đăng ký kênh broadcast (real-time)
├─ storage/
│  ├─ app/                        # File nội bộ (export/import, backup,…)
│  ├─ framework/                  # Cache, session, view compiled của Laravel
│  └─ logs/                       # Log hệ thống (laravel.log)
├─ tests/
│  ├─ Feature/                    # Test chức năng (API, Controller, flow)
│  │  └─ DonHangTest.php
│  └─ Unit/                       # Test đơn vị (Service, Helper,…)
│     └─ DonHangServiceTest.php
├─ .editorconfig                  # Quy định format code (dấu cách, tab,…)
├─ .env                           # File cấu hình môi trường cục bộ (DB, key, mail,…)
├─ .env.example                   # Mẫu .env – dùng khi clone repo
├─ .gitattributes
├─ .gitignore                     # Bỏ qua các file/thư mục khi đẩy lên Git
└─ composer.json                  # Khai báo dependency PHP (Laravel, package khác)

frontend/
├─ node*modules/ # Phụ thuộc bên thứ ba (tự sinh bởi npm)
├─ public/ # Tệp tĩnh phục vụ trực tiếp (favicon, ảnh, font) – không qua bundler
│ └─ logo.jpg
└─ src/ # Toàn bộ mã nguồn frontend
├─ api/ # Tầng gọi API (axios), tách theo domain nghiệp vụ
│ └─ dang-nhap-api.ts
├─ assets/ # Ảnh/tài nguyên import qua bundler (được hash, tối ưu khi build)
│ └─ react.svg
├─ components/ # Thành phần UI tái sử dụng (không gắn route)
│ ├─ admin/ # Component chỉ dùng trong khu Admin
│ │ └─ duongdan/ # Nhóm điều hướng cho Admin (breadcrumb, sidebar,…)
│ │ └─ thanh-ben-quan-tri.tsx
│ ├─ chung/ # Component dùng chung cho nhiều vai trò (guard, modal, dropdown,…)
│ │ └─ bao-ve-duong-dan.tsx
│ ├─ khachhang/ # Khung/tiện ích UI cho flow Khách hàng (mobile-first)
│ │ └─ dau-trang-di-dong.tsx
│ └─ thungan/ # Khối UI riêng cho Thu ngân (POS)
│ └─ bang-danh-sach-don.tsx
├─ config/ # Cấu hình toàn cục (axios instance, hằng số, util hệ thống)
│ └─ axios.ts
├─ contexts/ # React Context chia sẻ state & API toàn app (Auth, Search,…)
│ └─ AuthProvider.tsx
├─ hooks/ # Custom hooks – gom logic có trạng thái để tái sử dụng
│ └─ useAuth.ts
├─ layouts/ # Chứa các layouts của admin và nhân viên
│ ├─ admin/ # Layout khu Admin
│ │ └─ bo-cuc-quan-tri.tsx
│ └─ nhanvien/ # Layout khu Nhân viên
│ └─ bo-cuc-nhan-vien.tsx
├─ lib/ # Hàm/tiện ích thuần (không phụ thuộc React)
│ └─ utils.ts
├─ pages/ # Trang gắn route, chia theo module nghiệp vụ
| |\_admin/
│ ├─ danhmuc/ # Quản lý danh mục món (CRUD) cho Admin
│ │ └─ quan-ly-danh-muc.tsx
│ ├─ donhang/ # Quản lý đơn hàng (Admin)
│ │ |* quan-ly-don-hang.tsx
│ ├─ khachhang/ # Flow khách hàng (thực đơn/giỏ/đơn)
│ │ └─ man-hinh-thuc-don.tsx
│ ├─ nhanvien/ # Module QUẢN LÝ NHÂN VIÊN (CRUD, lọc, tìm kiếm, phân trang, khoá/mở)
│ │ └─ nhatkyhoatdong/ # Module NHẬT KÝ HOẠT ĐỘNG (audit logs: bộ lọc nâng cao, tìm kiếm, phân trang)
│ │ └─nhat-ky-hoat-dong.tsx
│ ├─ nhanvienmobile/ # Màn Nhân viên (mobile)
│ │ └─thuc-don-nhan-vien.tsx
│ ├─ quanlybanan/ # Quản lý sơ đồ bàn/tầng, trạng thái bàn
│ │ └─ quan-ly-ban-an.tsx
│ ├─ thongke/ # Báo cáo/biểu đồ/metrics thống kê
│ │ └─ thong-ke.tsx
│ ├─ thucdon/ # Quản lý thực đơn
│ │ └─ quan-ly-thuc-don.tsx
│ ├─ thungan/ # POS Thu ngân: danh sách bàn, gọi món, thanh toán
│ │ └─ man-hinh-thanh-toan.tsx
│ └─ xacthuc/ # Xác thực người dùng (đăng nhập, điều hướng sau login)
│ └─ dang-nhap.tsx
├─ routers/ # Bộ định tuyến theo vai trò/kênh (Admin/KH/NV/Thu ngân)
│ └─ NV_TN_Router.tsx
├─ services/  
 │ └─ .gitkeep
├─ store/  
 │ └─ .gitkeep
├─ tests/  
 │ └─ .gitkeep
└─ types/ # Kiểu TypeScript dùng chung toàn dự án
└─ types.ts
