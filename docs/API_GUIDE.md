# Hướng dẫn sử dụng API Đơn hàng

## API Endpoints

### 1. Lấy đơn hàng theo bàn cụ thể

```
GET /api/don-hang/ban/{id_ban_an}
```

**Mô tả:** Lấy thông tin đơn hàng chưa thanh toán của một bàn cụ thể.

**Response:**

```json
{
  "status": "success",
  "message": "Lấy đơn hàng thành công",
  "data": {
    "id_don_hang": 1,
    "id_ban_an": 5,
    "id_cua_hang": 1,
    "tong_tien": 150000,
    "phi_dich_vu": 15000,
    "vat": 15000,
    "trang_thai_don_hang": "Đang chế biến",
    "trang_thai_thanh_toan": "chưa thanh toán",
    "ngay_tao": "2024-01-15T10:30:00.000000Z",
    "ngay_cap_nhat": "2024-01-15T10:30:00.000000Z",
    "chi_tiet_don_hang": [
      {
        "id_chi_tiet": 1,
        "id_don_hang": 1,
        "id_mon_an": 1,
        "ten_mon_an": "Phở bò",
        "so_luong": 2,
        "gia": 50000,
        "ghi_chu": "Không hành",
        "trang_thai_che_bien": "Đang chế biến",
        "duong_dan_hinh": "images/pho-bo.jpg"
      }
    ]
  }
}
```

### 2. Cập nhật trạng thái thanh toán

```
PUT /api/don-hang/{id_don_hang}
```

**Body:**

```json
{
  "trang_thai_thanh_toan": "paid"
}
```

**Response:**

```json
{
  "status": "success",
  "message": "Cập nhật trạng thái thanh toán thành công",
  "data": {
    "id_don_hang": 1,
    "trang_thai_thanh_toan": "paid"
  }
}
```

**Các giá trị hợp lệ cho trang_thai_thanh_toan:**

- "unpaid" (chưa thanh toán)
- "paid" (đã thanh toán)
- "refunded" (hoàn tiền)

### 3. Lấy chi tiết đơn hàng theo ID

```
GET /api/don-hang/{id_don_hang}
```

### 4. Lấy danh sách bàn với thông tin đơn hàng

```
GET /api/ban-an-with-orders
```

**Mô tả:** Lấy danh sách tất cả bàn cùng với thông tin đơn hàng chưa thanh toán của từng bàn.

**Response:**

```json
{
  "error": false,
  "message": "Danh sách bàn với thông tin đơn hàng",
  "data": [
    {
      "id_ban_an": 1,
      "ten_ban": "Bàn 1",
      "suc_chua": 4,
      "trang_thai": "đang sử dụng",
      "has_order": true,
      "order_count": 2,
      "order_total": "90000.00",
      "id_cua_hang": 1,
      "created_at": "2025-07-12T10:29:43.000000Z",
      "updated_at": "2025-07-12T10:29:43.000000Z"
    }
  ]
}
```

**Lưu ý:** API này được tối ưu để lấy thông tin tất cả bàn cùng lúc thay vì gọi nhiều API riêng lẻ.

## Cách sử dụng trong Frontend

### Import API

```typescript
import orderApi, { Order, OrderItem } from "../../api/don-hang-api";
```

### Lấy đơn hàng theo bàn

```typescript
const getOrderByTable = async (tableId: number) => {
  try {
    const response = await orderApi.getOrderByTable(tableId);
    if (response.status === "success" && response.data) {
      // Xử lý dữ liệu đơn hàng
      const orderItems = response.data.chi_tiet_don_hang;
      const orderInfo = response.data;
    }
  } catch (error) {
    console.error("Lỗi khi lấy đơn hàng:", error);
  }
};
```

### Thanh toán đơn hàng

```typescript
const handlePayment = async (orderId: number) => {
  try {
    const response = await orderApi.updatePaymentStatus(
      orderId,
      "paid" // Sử dụng giá trị enum đúng
    );
    if (response.status === "success") {
      // Thanh toán thành công
      toast.success("Thanh toán thành công!");
    }
  } catch (error) {
    console.error("Lỗi khi thanh toán:", error);
  }
};
```

## Lưu ý

1. API chỉ trả về đơn hàng có trạng thái thanh toán là "unpaid", "Chưa thanh toán", chuỗi rỗng hoặc null
2. Đơn hàng được sắp xếp theo thời gian tạo mới nhất
3. Nếu bàn không có đơn hàng, API sẽ trả về `data: null`
4. Tất cả các API đều sử dụng base URL: `http://localhost:8000/api`
5. Hệ thống hỗ trợ cả giá trị enum tiếng Anh và tiếng Việt cho trạng thái thanh toán
