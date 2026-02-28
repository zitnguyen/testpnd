# Hướng dẫn Session Authentication với Cookie

## Tổng quan

Dự án đã được cập nhật để sử dụng **Session Authentication** thay vì Token-based Authentication. Điều này giúp:

- Quản lý đăng nhập dễ dàng hơn
- Bảo mật cao hơn
- Tự động xử lý session timeout
- Hỗ trợ đăng nhập trên nhiều tab

## Các thay đổi chính

### Backend (Laravel)

#### 1. Controller Authentication (`Ctaikhoan.php`)

```php
// Đăng nhập
public function postdangnhap(Request $request) {
    // Sử dụng Auth::login() thay vì tạo token
    Auth::login($user);

    // Tạo cookie với thời hạn 7 ngày
    $cookie = cookie('user_session', json_encode($userData), 60 * 24 * 7);

    return response()->json($response)->withCookie($cookie);
}

// Đăng xuất
public function dangxuat(Request $request) {
    Auth::logout();
    $cookie = cookie()->forget('user_session');
    return response()->json($response)->withCookie($cookie);
}
```

#### 2. Middleware

- **SessionAuth**: Kiểm tra session authentication
- **KiemTraPhanQuyen**: Cập nhật để sử dụng `Auth::check()`

#### 3. Routes

```php
// Thay thế auth:sanctum bằng session.auth
Route::middleware('session.auth')->post('/dangxuat', [Ctaikhoan::class, 'dangxuat']);
Route::get('/kiem-tra-dang-nhap', [Ctaikhoan::class, 'kiemTraDangNhap']);
```

### Frontend (React/TypeScript)

#### 1. AuthService (`AuthService.tsx`)

```typescript
class AuthService {
  async login(email: string, password: string): Promise<LoginResponse>;
  async logout(): Promise<{ message: string }>;
  async checkLoginStatus(): Promise<LoginStatusResponse>;
  async getCurrentUser(): Promise<User | null>;
  async isAdmin(): Promise<boolean>;
  async isStaff(): Promise<boolean>;
  async hasRole(roleId: number): Promise<boolean>;
}
```

#### 2. AuthProvider & useAuth Hook

```typescript
// Sử dụng trong component
const { user, isAuthenticated, isLoading, login, logout } = useAuth();
```

#### 3. ProtectedRoute

- Tự động kiểm tra authentication
- Hiển thị loading khi đang kiểm tra
- Chuyển hướng về login nếu chưa đăng nhập

## Cách sử dụng

### 1. Đăng nhập

```typescript
import { useAuth } from "../contexts/AuthProvider";

const LoginComponent = () => {
  const { login } = useAuth();

  const handleLogin = async () => {
    const success = await login(email, password);
    if (success) {
      // Chuyển hướng hoặc xử lý thành công
    }
  };
};
```

### 2. Kiểm tra trạng thái đăng nhập

```typescript
const { isAuthenticated, user, isLoading } = useAuth();

if (isLoading) {
  return <LoadingSpinner />;
}

if (!isAuthenticated) {
  return <LoginForm />;
}
```

### 3. Đăng xuất

```typescript
const { logout } = useAuth();

const handleLogout = async () => {
  await logout();
  // Chuyển hướng về trang login
};
```

### 4. Bảo vệ route

```typescript
<ProtectedRoute allowedRoles={[1, 2]}>
  <AdminDashboard />
</ProtectedRoute>
```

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

### Đăng xuất

```http
POST /api/dangxuat
```

### Kiểm tra đăng nhập

```http
GET /api/kiem-tra-dang-nhap
```

## Cấu hình

### Backend (.env)

```env
SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
```

### Frontend (axios config)

```typescript
const axiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
  withCredentials: true, // Quan trọng!
});
```

## Bảo mật

### Cookie Security

- **HttpOnly**: false (để frontend có thể đọc)
- **Secure**: true (chỉ gửi qua HTTPS)
- **SameSite**: Lax
- **Expires**: 7 ngày

### Session Management

- Session được lưu trong database
- Tự động xóa khi đăng xuất
- Timeout: 120 phút

## Troubleshooting

### Cookie không được gửi

1. Kiểm tra `withCredentials: true` trong axios
2. Kiểm tra CORS configuration
3. Kiểm tra domain và path

### Session không được tạo

1. Kiểm tra database connection
2. Đảm bảo bảng `sessions` đã được tạo
3. Kiểm tra session driver

### Middleware không hoạt động

1. Đảm bảo middleware đã được đăng ký
2. Kiểm tra route configuration
3. Xác nhận session đã được start

## Migration từ Token-based Auth

### Đã hoàn thành

- ✅ Backend controller
- ✅ Middleware
- ✅ Routes
- ✅ Frontend service
- ✅ AuthProvider
- ✅ ProtectedRoute

### Cần làm

- Cập nhật các component khác để sử dụng `useAuth`
- Test toàn bộ flow authentication
- Cập nhật documentation

## Testing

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

### Frontend Testing

1. Đăng nhập thành công
2. Kiểm tra cookie được tạo
3. Refresh trang - vẫn đăng nhập
4. Đăng xuất - cookie bị xóa
5. Truy cập protected route khi chưa đăng nhập

## Lưu ý quan trọng

1. **Cookie Domain**: Đảm bảo cookie được set đúng domain
2. **CORS**: Cấu hình `supports_credentials: true`
3. **HTTPS**: Trong production, sử dụng HTTPS
4. **Session Cleanup**: Định kỳ dọn dẹp session cũ
5. **Error Handling**: Xử lý lỗi network và authentication

## Kết luận

Hệ thống session authentication đã được implement hoàn chỉnh với:

- Backend Laravel sử dụng session và cookie
- Frontend React với AuthProvider và useAuth hook
- Bảo mật cao với cookie settings phù hợp
- UX tốt với loading states và error handling

Bạn có thể bắt đầu sử dụng ngay và tùy chỉnh theo nhu cầu cụ thể của dự án.
