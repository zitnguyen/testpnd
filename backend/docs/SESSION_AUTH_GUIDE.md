# Hướng dẫn sử dụng Session Authentication với Cookie

## Tổng quan

Hệ thống đã được cập nhật để sử dụng session authentication thay vì token-based authentication. Điều này giúp quản lý đăng nhập dễ dàng hơn và bảo mật hơn.

## Các thay đổi chính

### 1. Controller Authentication (`Ctaikhoan.php`)

-   **Đăng nhập**: Sử dụng `Auth::login($user)` thay vì tạo token
-   **Cookie**: Tự động tạo cookie `user_session` với thời hạn 7 ngày
-   **Đăng xuất**: Sử dụng `Auth::logout()` và xóa cookie
-   **Kiểm tra đăng nhập**: Thêm method `kiemTraDangNhap()`

### 2. Middleware

-   **SessionAuth**: Middleware mới để kiểm tra session
-   **KiemTraPhanQuyen**: Cập nhật để sử dụng `Auth::check()` thay vì `$request->user()`

### 3. Routes

-   Thay thế `auth:sanctum` bằng `session.auth`
-   Thêm route `/kiem-tra-dang-nhap` để kiểm tra trạng thái đăng nhập

## API Endpoints

### Đăng nhập

```http
POST /api/postdangnhap
Content-Type: application/json

{
    "email": "user@example.com",
    "password": "password"
}
```

**Response thành công:**

```json
{
    "message": "Đăng nhập thành công",
    "user": {
        "id_tai_khoan": 1,
        "ho_ten": "Nguyễn Văn A",
        "sdt": "0123456789",
        "email": "user@example.com",
        "id_cua_hang": 1,
        "id_vai_tro": 1
    }
}
```

### Đăng xuất

```http
POST /api/dangxuat
```

**Response:**

```json
{
    "message": "Đăng xuất thành công"
}
```

### Kiểm tra đăng nhập

```http
GET /api/kiem-tra-dang-nhap
```

**Response khi đã đăng nhập:**

```json
{
    "isLoggedIn": true,
    "user": {
        "id_tai_khoan": 1,
        "ho_ten": "Nguyễn Văn A",
        "sdt": "0123456789",
        "email": "user@example.com",
        "id_cua_hang": 1,
        "id_vai_tro": 1
    }
}
```

**Response khi chưa đăng nhập:**

```json
{
    "isLoggedIn": false
}
```

## Cấu hình Frontend

### Axios Configuration

Đảm bảo axios được cấu hình để gửi cookie:

```javascript
import axios from "axios";

axios.defaults.withCredentials = true;
```

### React/TypeScript Example

```typescript
// Login function
const login = async (email: string, password: string) => {
    try {
        const response = await axios.post("/api/postdangnhap", {
            email,
            password,
        });

        if (response.data.message === "Đăng nhập thành công") {
            // Lưu thông tin user vào state/context
            setUser(response.data.user);
            return true;
        }
    } catch (error) {
        console.error("Đăng nhập thất bại:", error);
        return false;
    }
};

// Logout function
const logout = async () => {
    try {
        await axios.post("/api/dangxuat");
        // Xóa thông tin user khỏi state/context
        setUser(null);
    } catch (error) {
        console.error("Đăng xuất thất bại:", error);
    }
};

// Check login status
const checkLoginStatus = async () => {
    try {
        const response = await axios.get("/api/kiem-tra-dang-nhap");
        if (response.data.isLoggedIn) {
            setUser(response.data.user);
            return true;
        }
    } catch (error) {
        console.error("Kiểm tra đăng nhập thất bại:", error);
    }
    return false;
};
```

## Bảo mật

### Cookie Security

-   Cookie được mã hóa và chỉ gửi qua HTTPS
-   Thời hạn cookie: 7 ngày
-   HttpOnly: false (để frontend có thể đọc)
-   Secure: true (chỉ gửi qua HTTPS)
-   SameSite: Lax

### Session Management

-   Session được lưu trong database
-   Tự động xóa session khi đăng xuất
-   Session timeout: 120 phút (có thể cấu hình trong .env)

## Troubleshooting

### Cookie không được gửi

1. Kiểm tra CORS configuration (`supports_credentials: true`)
2. Đảm bảo frontend gửi `withCredentials: true`
3. Kiểm tra domain và path của cookie

### Session không được tạo

1. Kiểm tra database connection
2. Đảm bảo bảng `sessions` đã được tạo
3. Kiểm tra session driver trong config

### Middleware không hoạt động

1. Đảm bảo middleware đã được đăng ký trong Kernel.php
2. Kiểm tra route middleware configuration
3. Xác nhận session đã được start

## Migration từ Token-based Auth

### Backend Changes

-   ✅ Controller đã được cập nhật
-   ✅ Middleware đã được cập nhật
-   ✅ Routes đã được cập nhật

### Frontend Changes

-   Cập nhật axios configuration
-   Thay đổi logic authentication
-   Cập nhật error handling

## Testing

### Test Cases

1. **Đăng nhập thành công**: Tạo session và cookie
2. **Đăng nhập thất bại**: Trả về lỗi 401
3. **Đăng xuất**: Xóa session và cookie
4. **Kiểm tra đăng nhập**: Trả về trạng thái hiện tại
5. **Protected routes**: Chặn truy cập khi chưa đăng nhập
6. **Role-based access**: Kiểm tra quyền truy cập

### Manual Testing

```bash
# Test đăng nhập
curl -X POST http://localhost:8000/api/postdangnhap \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}' \
  -c cookies.txt

# Test protected route
curl -X GET http://localhost:8000/api/admin-page \
  -b cookies.txt

# Test đăng xuất
curl -X POST http://localhost:8000/api/dangxuat \
  -b cookies.txt
```
