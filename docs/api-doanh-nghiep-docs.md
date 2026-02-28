# 📘 API Documentation - Quản lý Doanh Nghiệp

**Version:** 2.0  
**Author:** Hoài Nam  
**Branch:** `hoainam-apidoanhnghiep`  
**Base Branch:** `SP0109-Update-Consultant-UI-API`  
**Last Updated:** November 01, 2025

---

## 📑 Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Database Schema](#2-database-schema)
3. [Model & Relationships](#3-model--relationships)
4. [API Endpoints](#4-api-endpoints)
5. [Request & Response Examples](#5-request--response-examples)
6. [Error Handling](#6-error-handling)
7. [Cloudinary Integration](#7-cloudinary-integration)
8. [Testing Guide](#8-testing-guide)
9. [Frontend Integration](#9-frontend-integration)

---

## 1. Tổng quan

### 1.1 Giới thiệu

API Quản lý Doanh Nghiệp cung cấp đầy đủ các chức năng CRUD (Create, Read, Update, Delete) cho việc quản lý thông tin doanh nghiệp trong hệ thống quản lý nhà hàng.

### 1.2 Tính năng chính

- ✅ **CRUD đầy đủ**: Tạo, đọc, cập nhật, xóa doanh nghiệp
- ✅ **Upload ảnh**: Tích hợp Cloudinary cho việc lưu trữ ảnh đại diện
- ✅ **Phân trang**: Hỗ trợ phân trang cho danh sách doanh nghiệp
- ✅ **Tìm kiếm**: Tìm kiếm theo tên, địa chỉ, mô tả (không phân biệt hoa thường)
- ✅ **Filter**: Lọc theo trạng thái hoạt động
- ✅ **Validation**: Kiểm tra dữ liệu đầu vào đầy đủ
- ✅ **Ràng buộc**: Kiểm tra ràng buộc trước khi xóa (không cho xóa nếu còn cửa hàng)
- ✅ **Eager Loading**: Load cửa hàng kèm theo khi lấy chi tiết

### 1.3 Base URL

```
Local Development: http://127.0.0.1:8000/api
Production: https://your-domain.com/api
```

### 1.4 Authentication

_Hiện tại chưa có authentication. Sẽ cập nhật trong phiên bản sau._

---

## 2. Database Schema

### 2.1 Bảng `doanh_nghiep`

| Column           | Type         | Null | Default | Description                                   |
| ---------------- | ------------ | ---- | ------- | --------------------------------------------- |
| id_doanh_nghiep  | int (PK)     | NO   | AUTO    | ID doanh nghiệp                               |
| ten_doanh_nghiep | varchar(255) | NO   | -       | Tên doanh nghiệp                              |
| dia_chi          | varchar(500) | NO   | -       | Địa chỉ doanh nghiệp                          |
| hinh_dai_dien    | varchar(500) | YES  | NULL    | URL ảnh đại diện từ Cloudinary                |
| mo_ta            | text         | YES  | NULL    | Mô tả về doanh nghiệp                         |
| active           | tinyint(1)   | NO   | 1       | Trạng thái hoạt động (1: active, 0: inactive) |
| created_at       | timestamp    | YES  | NULL    | Thời gian tạo                                 |
| updated_at       | timestamp    | YES  | NULL    | Thời gian cập nhật cuối                       |

### 2.2 Indexes

```sql
PRIMARY KEY (id_doanh_nghiep)
INDEX idx_active (active)
INDEX idx_ten_doanh_nghiep (ten_doanh_nghiep)
```

### 2.3 Constraints

- `ten_doanh_nghiep`: NOT NULL, max 255 characters
- `dia_chi`: NOT NULL, max 500 characters
- `active`: DEFAULT 1

---

## 3. Model & Relationships

### 3.1 Model: `DoanhNghiep`

**Location:** `backend/app/Models/DoanhNghiep.php`

```php
namespace App\Models;

class DoanhNghiep extends Model
{
    protected $table = 'doanh_nghiep';
    protected $primaryKey = 'id_doanh_nghiep';
    public $timestamps = true;

    protected $fillable = [
        'ten_doanh_nghiep',
        'dia_chi',
        'hinh_dai_dien',
        'mo_ta',
        'active'
    ];

    protected $casts = [
        'id_doanh_nghiep' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'active' => 1
    ];
}
```

### 3.2 Relationships

#### **1. One-to-Many: Doanh Nghiệp → Cửa Hàng**

```php
public function cuaHangs()
{
    return $this->hasMany(CuaHang::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
}
```

**Mô tả:** Một doanh nghiệp có thể có nhiều cửa hàng.

#### **2. One-to-Many: Doanh Nghiệp → Tài Khoản**

```php
public function taiKhoans()
{
    return $this->hasMany(TaiKhoan::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
}
```

**Mô tả:** Một doanh nghiệp có thể có nhiều tài khoản.

#### **3. One-to-Many: Doanh Nghiệp → Danh Mục**

```php
public function danhMucs()
{
    return $this->hasMany(DanhMuc::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
}
```

**Mô tả:** Một doanh nghiệp có thể có nhiều danh mục món ăn.

#### **4. One-to-Many: Doanh Nghiệp → Món Phụ**

```php
public function monPhus()
{
    return $this->hasMany(MonPhu::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
}
```

**Mô tả:** Một doanh nghiệp có thể có nhiều món phụ/tùy chọn.

### 3.3 Scopes

#### **Active Scope**

```php
public function scopeActive($query)
{
    return $query->where('active', 1);
}
```

**Sử dụng:**

```php
DoanhNghiep::active()->get(); // Chỉ lấy doanh nghiệp đang hoạt động
```

---

## 4. API Endpoints

### 📋 Tổng quan Endpoints

| Method | Endpoint                           | Description                                           |
| ------ | ---------------------------------- | ----------------------------------------------------- |
| GET    | `/get-doanh-nghiep`                | Lấy danh sách doanh nghiệp (có phân trang & tìm kiếm) |
| GET    | `/get-doanh-nghiep-chi-tiet/{id}`  | Lấy chi tiết doanh nghiệp theo ID                     |
| POST   | `/post-doanh-nghiep`               | Tạo doanh nghiệp mới (có upload ảnh)                  |
| POST   | `/post-doanh-nghiep-cap-nhat/{id}` | Cập nhật doanh nghiệp (có upload ảnh)                 |
| DELETE | `/delete-doanh-nghiep/{id}`        | Xóa doanh nghiệp                                      |
| GET    | `/get-doanh-nghiep-tim-kiem`       | Tìm kiếm doanh nghiệp                                 |

---

### 4.1 GET - Lấy danh sách doanh nghiệp

#### Endpoint

```
GET /api/get-doanh-nghiep
```

#### Query Parameters

| Parameter | Type    | Required | Default | Description                         |
| --------- | ------- | -------- | ------- | ----------------------------------- |
| perPage   | integer | No       | 10      | Số lượng item trên 1 trang          |
| search    | string  | No       | ""      | Từ khóa tìm kiếm (tên hoặc địa chỉ) |

#### Logic xử lý

1. Lấy tham số `perPage` và `search` từ request
2. Tìm kiếm theo `ten_doanh_nghiep` HOẶC `dia_chi` nếu có từ khóa
3. Sắp xếp theo `id_doanh_nghiep` giảm dần (mới nhất trước)
4. Phân trang kết quả
5. Format response đồng nhất

#### Request Example

```bash
GET /api/get-doanh-nghiep?perPage=5&search=Sài Gòn
```

#### Success Response (200 OK)

```json
{
  "error": false,
  "message": "Danh sách doanh nghiệp",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id_doanh_nghiep": 1,
        "ten_doanh_nghiep": "Tập đoàn Ẩm thực Sài Gòn",
        "dia_chi": "123 Đường Nguyễn Huệ, Quận 1, TP.HCM",
        "hinh_dai_dien": "https://res.cloudinary.com/demo/image/upload/v123/doanh-nghiep/logo.jpg",
        "mo_ta": "Chuỗi nhà hàng cao cấp phục vụ ẩm thực Việt Nam và quốc tế",
        "active": true,
        "created_at": "2025-11-01T19:17:13.000000Z",
        "updated_at": "2025-11-01T19:17:13.000000Z"
      }
    ],
    "total": 15,
    "last_page": 3
  }
}
```

#### Error Response (500)

```json
{
  "error": true,
  "message": "Lỗi khi lấy danh sách doanh nghiệp",
  "details": "Error message..."
}
```

---

### 4.2 GET - Lấy chi tiết doanh nghiệp

#### Endpoint

```
GET /api/get-doanh-nghiep-chi-tiet/{id_doanh_nghiep}
```

#### URL Parameters

| Parameter       | Type    | Required | Description         |
| --------------- | ------- | -------- | ------------------- |
| id_doanh_nghiep | integer | Yes      | ID của doanh nghiệp |

#### Logic xử lý

1. Tìm doanh nghiệp theo ID
2. Eager load danh sách cửa hàng (`cuaHangs` relationship)
3. Trả về thông tin đầy đủ bao gồm danh sách cửa hàng
4. Nếu không tìm thấy, trả về lỗi 404

#### Request Example

```bash
GET /api/get-doanh-nghiep-chi-tiet/1
```

#### Success Response (200 OK)

```json
{
  "error": false,
  "message": "Chi tiết doanh nghiệp",
  "data": {
    "id_doanh_nghiep": 1,
    "ten_doanh_nghiep": "Tập đoàn Ẩm thực Sài Gòn",
    "dia_chi": "123 Đường Nguyễn Huệ, Quận 1, TP.HCM",
    "hinh_dai_dien": "https://res.cloudinary.com/demo/image/upload/v123/doanh-nghiep/logo.jpg",
    "mo_ta": "Chuỗi nhà hàng cao cấp phục vụ ẩm thực Việt Nam và quốc tế",
    "active": true,
    "cua_hang": [
      {
        "id_cua_hang": 1,
        "ten_cua_hang": "Chi nhánh Quận 1",
        "dia_chi": "123 Nguyễn Huệ, Q1"
      },
      {
        "id_cua_hang": 2,
        "ten_cua_hang": "Chi nhánh Quận 3",
        "dia_chi": "456 Võ Văn Tần, Q3"
      }
    ],
    "created_at": "2025-11-01T19:17:13.000000Z",
    "updated_at": "2025-11-01T19:17:13.000000Z"
  }
}
```

#### Error Response (404 Not Found)

```json
{
  "error": true,
  "message": "Không tìm thấy doanh nghiệp"
}
```

---

### 4.3 POST - Tạo doanh nghiệp mới

#### Endpoint

```
POST /api/post-doanh-nghiep
```

#### Content-Type

```
multipart/form-data
```

#### Form Data Parameters

| Field            | Type    | Required | Max Size  | Validation                                             |
| ---------------- | ------- | -------- | --------- | ------------------------------------------------------ |
| ten_doanh_nghiep | string  | **Yes**  | 255 chars | required, string, max:255                              |
| dia_chi          | string  | **Yes**  | 500 chars | required, string, max:500                              |
| hinh_dai_dien    | file    | No       | 5MB       | nullable, image, mimes:jpeg,png,jpg,gif,webp, max:5120 |
| mo_ta            | string  | No       | -         | nullable, string                                       |
| active           | boolean | No       | -         | nullable, boolean (default: true)                      |

#### Logic xử lý

1. **Validate** dữ liệu đầu vào
2. Nếu có file `hinh_dai_dien`:
   - Cấu hình Cloudinary từ environment variables
   - Upload ảnh lên Cloudinary vào folder `doanh-nghiep/`
   - Lưu URL ảnh vào field `hinh_dai_dien`
3. Set `active = true` nếu không được cung cấp
4. Tạo bản ghi mới trong database
5. Trả về thông tin doanh nghiệp vừa tạo

#### Request Example (Postman)

**URL:**

```
POST http://127.0.0.1:8000/api/post-doanh-nghiep
```

**Body: form-data**

| Key              | Type | Value                                 |
| ---------------- | ---- | ------------------------------------- |
| ten_doanh_nghiep | Text | Công ty TNHH ABC                      |
| dia_chi          | Text | 123 Nguyễn Huệ, Quận 1, TP.HCM        |
| hinh_dai_dien    | File | [Select logo.png]                     |
| mo_ta            | Text | Công ty chuyên về công nghệ thông tin |
| active           | Text | true                                  |

#### Request Example (cURL)

```bash
curl -X POST http://127.0.0.1:8000/api/post-doanh-nghiep \
  -F "ten_doanh_nghiep=Công ty TNHH ABC" \
  -F "dia_chi=123 Nguyễn Huệ, Quận 1, TP.HCM" \
  -F "hinh_dai_dien=@/path/to/logo.png" \
  -F "mo_ta=Công ty chuyên về công nghệ thông tin" \
  -F "active=true"
```

#### Success Response (201 Created)

```json
{
  "error": false,
  "message": "Tạo doanh nghiệp thành công",
  "data": {
    "id_doanh_nghiep": 5,
    "ten_doanh_nghiep": "Công ty TNHH ABC",
    "dia_chi": "123 Nguyễn Huệ, Quận 1, TP.HCM",
    "hinh_dai_dien": "https://res.cloudinary.com/demo/image/upload/v123/doanh-nghiep/abc123.jpg",
    "mo_ta": "Công ty chuyên về công nghệ thông tin",
    "active": true,
    "created_at": "2025-11-01T20:30:00.000000Z",
    "updated_at": "2025-11-01T20:30:00.000000Z"
  }
}
```

#### Validation Error Response (422)

```json
{
  "error": true,
  "message": "Dữ liệu không hợp lệ",
  "details": {
    "ten_doanh_nghiep": ["Tên doanh nghiệp là bắt buộc"],
    "dia_chi": ["Địa chỉ là bắt buộc"],
    "hinh_dai_dien": ["File phải là ảnh", "Ảnh không được vượt quá 5MB"]
  }
}
```

---

### 4.4 POST - Cập nhật doanh nghiệp

#### Endpoint

```
POST /api/post-doanh-nghiep-cap-nhat/{id_doanh_nghiep}
```

> **Lưu ý:** Sử dụng POST thay vì PUT do Laravel xử lý `multipart/form-data` tốt hơn với POST method.

#### Content-Type

```
multipart/form-data
```

#### URL Parameters

| Parameter       | Type    | Required | Description                      |
| --------------- | ------- | -------- | -------------------------------- |
| id_doanh_nghiep | integer | **Yes**  | ID của doanh nghiệp cần cập nhật |

#### Form Data Parameters

| Field            | Type    | Required | Max Size  | Validation                                              |
| ---------------- | ------- | -------- | --------- | ------------------------------------------------------- |
| ten_doanh_nghiep | string  | No       | 255 chars | sometimes, string, max:255                              |
| dia_chi          | string  | No       | 500 chars | sometimes, string, max:500                              |
| hinh_dai_dien    | file    | No       | 5MB       | sometimes, image, mimes:jpeg,png,jpg,gif,webp, max:5120 |
| mo_ta            | string  | No       | -         | sometimes, string                                       |
| active           | boolean | No       | -         | sometimes, boolean                                      |

> **Quan trọng:** Chỉ gửi các field cần cập nhật. Các field không gửi sẽ giữ nguyên giá trị cũ.

#### Logic xử lý

1. Tìm doanh nghiệp theo ID, trả về 404 nếu không tồn tại
2. **Validate** chỉ các field được gửi lên
3. Xây dựng mảng `$data` chỉ với các field có trong request
4. Nếu có file `hinh_dai_dien` mới:
   - Upload ảnh mới lên Cloudinary
   - Cập nhật URL ảnh mới
5. Cập nhật database với `$data`
6. Refresh model và trả về dữ liệu mới

#### Request Example 1: Cập nhật có ảnh mới

**URL:**

```
POST http://127.0.0.1:8000/api/post-doanh-nghiep-cap-nhat/1
```

**Body: form-data**

| Key              | Type | Value                      |
| ---------------- | ---- | -------------------------- |
| ten_doanh_nghiep | Text | Tập đoàn ABC (Updated)     |
| dia_chi          | Text | 456 Lê Lợi, Quận 1, TP.HCM |
| hinh_dai_dien    | File | [Select new-logo.png]      |
| mo_ta            | Text | Mô tả mới                  |

#### Request Example 2: Cập nhật không đổi ảnh

**Body: form-data**

| Key              | Type | Value        |
| ---------------- | ---- | ------------ |
| ten_doanh_nghiep | Text | Tập đoàn XYZ |
| active           | Text | false        |

_(Chỉ gửi 2 field, các field khác giữ nguyên)_

#### Success Response (200 OK)

```json
{
  "error": false,
  "message": "Cập nhật doanh nghiệp thành công",
  "data": {
    "id_doanh_nghiep": 1,
    "ten_doanh_nghiep": "Tập đoàn ABC (Updated)",
    "dia_chi": "456 Lê Lợi, Quận 1, TP.HCM",
    "hinh_dai_dien": "https://res.cloudinary.com/demo/image/upload/v124/doanh-nghiep/new.jpg",
    "mo_ta": "Mô tả mới",
    "active": true,
    "created_at": "2025-11-01T19:17:13.000000Z",
    "updated_at": "2025-11-01T20:45:00.000000Z"
  }
}
```

#### Error Response (404 Not Found)

```json
{
  "error": true,
  "message": "Không tìm thấy doanh nghiệp"
}
```

---

### 4.5 DELETE - Xóa doanh nghiệp

#### Endpoint

```
DELETE /api/delete-doanh-nghiep/{id_doanh_nghiep}
```

#### URL Parameters

| Parameter       | Type    | Required | Description                 |
| --------------- | ------- | -------- | --------------------------- |
| id_doanh_nghiep | integer | **Yes**  | ID của doanh nghiệp cần xóa |

#### Logic xử lý

1. Tìm doanh nghiệp theo ID, trả về 404 nếu không tồn tại
2. **Kiểm tra ràng buộc:** Đếm số lượng cửa hàng thuộc doanh nghiệp này
3. Nếu `cuaHangs()->count() > 0`: Trả về lỗi 400, không cho phép xóa
4. Nếu không có cửa hàng: Xóa doanh nghiệp
5. Trả về thông báo thành công

#### Request Example

```bash
DELETE /api/delete-doanh-nghiep/5
```

#### Success Response (200 OK)

```json
{
  "error": false,
  "message": "Xóa doanh nghiệp thành công"
}
```

#### Error Response (404 Not Found)

```json
{
  "error": true,
  "message": "Không tìm thấy doanh nghiệp"
}
```

#### Error Response (400 Bad Request)

```json
{
  "error": true,
  "message": "Không thể xóa doanh nghiệp vì còn cửa hàng thuộc doanh nghiệp này"
}
```

**Business Rule:** Không được phép xóa doanh nghiệp nếu còn cửa hàng để đảm bảo tính toàn vẹn dữ liệu.

---

### 4.6 GET - Tìm kiếm doanh nghiệp

#### Endpoint

```
GET /api/get-doanh-nghiep-tim-kiem
```

#### Query Parameters

| Parameter | Type    | Required | Default | Max | Description                            |
| --------- | ------- | -------- | ------- | --- | -------------------------------------- |
| q         | string  | No       | ""      | -   | Từ khóa tìm kiếm (tên, địa chỉ, mô tả) |
| limit     | integer | No       | 10      | 50  | Số lượng item trên 1 trang             |
| active    | boolean | No       | -       | -   | Lọc theo trạng thái (true/false)       |

#### Logic xử lý

1. Lấy tham số `q`, `limit`, `active` từ request
2. Giới hạn `limit` tối đa 50 items
3. Nếu có `active`: Filter theo trạng thái
4. Nếu có `q`: Tìm kiếm không phân biệt hoa thường trong:
   - `ten_doanh_nghiep`
   - `dia_chi`
   - `mo_ta`
5. Sử dụng `whereRaw` với `LOWER()` để tìm kiếm case-insensitive
6. Sắp xếp theo `id_doanh_nghiep` giảm dần
7. Phân trang và format response

#### Request Example 1: Tìm kiếm cơ bản

```bash
GET /api/get-doanh-nghiep-tim-kiem?q=Sài Gòn
```

#### Request Example 2: Tìm kiếm + filter + phân trang

```bash
GET /api/get-doanh-nghiep-tim-kiem?q=nhà hàng&active=true&limit=20
```

#### Request Example 3: Lấy tất cả doanh nghiệp đang hoạt động

```bash
GET /api/get-doanh-nghiep-tim-kiem?active=true&limit=50
```

#### Success Response (200 OK)

```json
{
  "error": false,
  "message": "Tìm kiếm doanh nghiệp thành công",
  "data": {
    "current_page": 1,
    "data": [
      {
        "id_doanh_nghiep": 1,
        "ten_doanh_nghiep": "Tập đoàn Ẩm thực Sài Gòn",
        "dia_chi": "123 Đường Nguyễn Huệ, Quận 1, TP.HCM",
        "hinh_dai_dien": "https://res.cloudinary.com/demo/image/upload/v123/doanh-nghiep/logo.jpg",
        "mo_ta": "Chuỗi nhà hàng cao cấp",
        "active": true,
        "created_at": "2025-11-01T19:17:13.000000Z",
        "updated_at": "2025-11-01T19:17:13.000000Z"
      }
    ],
    "total": 15,
    "last_page": 1,
    "per_page": 20
  }
}
```

#### Success Response - Không tìm thấy kết quả

```json
{
  "error": false,
  "message": "Tìm kiếm doanh nghiệp thành công",
  "data": {
    "current_page": 1,
    "data": [],
    "total": 0,
    "last_page": 1,
    "per_page": 10
  }
}
```

---

## 5. Request & Response Examples

### 5.1 Complete CRUD Flow

#### **Step 1: Tạo doanh nghiệp mới**

```bash
POST /api/post-doanh-nghiep
Content-Type: multipart/form-data

ten_doanh_nghiep: Công ty ABC
dia_chi: 123 Nguyễn Huệ, Q1
hinh_dai_dien: [logo.png]
mo_ta: Công ty mới
```

**Response:**

```json
{
    "error": false,
    "message": "Tạo doanh nghiệp thành công",
    "data": {
        "id_doanh_nghiep": 10,
        ...
    }
}
```

#### **Step 2: Lấy chi tiết**

```bash
GET /api/get-doanh-nghiep-chi-tiet/10
```

#### **Step 3: Cập nhật thông tin**

```bash
POST /api/post-doanh-nghiep-cap-nhat/10
Content-Type: multipart/form-data

ten_doanh_nghiep: Công ty ABC Updated
```

#### **Step 4: Tìm kiếm**

```bash
GET /api/get-doanh-nghiep-tim-kiem?q=ABC
```

#### **Step 5: Xóa**

```bash
DELETE /api/delete-doanh-nghiep/10
```

---

## 6. Error Handling

### 6.1 HTTP Status Codes

| Code | Meaning     | Use Case                              |
| ---- | ----------- | ------------------------------------- |
| 200  | OK          | Request thành công (GET, PUT, DELETE) |
| 201  | Created     | Tạo mới thành công (POST)             |
| 400  | Bad Request | Vi phạm business rule                 |
