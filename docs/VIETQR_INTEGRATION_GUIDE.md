# Hướng dẫn triển khai thanh toán QR Code VietQR

## Tổng quan

Hệ thống thanh toán QR Code sử dụng chuẩn VietQR để cho phép khách hàng thanh toán bằng cách quét mã QR từ ứng dụng ngân hàng. Khi khách hàng quét mã, thông tin thanh toán (số tiền, nội dung) sẽ được tự động điền vào ứng dụng ngân hàng.

## Cách hoạt động

### 1. Quy trình thanh toán

1. **Khách hàng chọn thanh toán bằng QR Code**
2. **Hệ thống tạo mã QR** với thông tin:
   - Số tiền cần thanh toán
   - Thông tin ngân hàng nhận tiền
   - Nội dung chuyển khoản (mã đơn hàng)
3. **Khách hàng quét mã QR** bằng ứng dụng ngân hàng
4. **Ứng dụng ngân hàng tự động điền** thông tin thanh toán
5. **Khách hàng xác nhận** và hoàn tất thanh toán
6. **Thu ngân xác nhận** đã nhận tiền

### 2. Thông tin hiển thị trên tài khoản khách hàng

Khi khách hàng quét mã QR, ứng dụng ngân hàng sẽ hiển thị:

- **Số tiền**: Tự động điền số tiền cần thanh toán
- **Ngân hàng nhận**: Tên ngân hàng và số tài khoản
- **Chủ tài khoản**: Tên chủ tài khoản nhận tiền
- **Nội dung**: Mã đơn hàng (VD: DH123)

## Cấu hình hệ thống

### 1. Cấu hình môi trường

Thêm các biến môi trường vào file `.env`:

```env
# VietQR Configuration
VIETQR_BANK_ID=VCB
VIETQR_ACCOUNT_NO=0123456789
VIETQR_ACCOUNT_NAME=CONG TY ABC
VIETQR_API_URL=https://api.vietqr.io
```

### 2. Danh sách ngân hàng hỗ trợ

Hệ thống hỗ trợ các ngân hàng chính:

- **VCB** - Vietcombank
- **TCB** - Techcombank
- **MB** - MB Bank
- **VPB** - VPBank
- **ACB** - ACB
- **BIDV** - BIDV
- **AGB** - Agribank
- **SCB** - SCB
- **TPB** - TPBank
- **MSB** - MSB

## API Endpoints

### 1. Tạo QR Code thanh toán

```
POST /api/generate-payment-qr
```

**Request Body:**

```json
{
  "amount": 150000,
  "order_id": "123",
  "bank_id": "VCB",
  "account_no": "0123456789",
  "account_name": "CONG TY ABC"
}
```

**Response:**

```json
{
  "status": "success",
  "message": "Tạo QR code thanh toán thành công",
  "data": {
    "qr_url": "https://img.vietqr.io/image/VCB-0123456789-compact2.png?...",
    "qr_svg": "<svg>...</svg>",
    "bank_info": {
      "bank_id": "VCB",
      "account_no": "0123456789",
      "account_name": "CONG TY ABC"
    },
    "payment_info": {
      "amount": 150000,
      "order_id": "123",
      "transfer_info": "DH123"
    }
  }
}
```

### 2. Lấy danh sách ngân hàng hỗ trợ

```
GET /api/supported-banks
```

**Response:**

```json
{
  "status": "success",
  "message": "Danh sách ngân hàng hỗ trợ VietQR",
  "data": [
    {
      "id": "VCB",
      "name": "Vietcombank",
      "logo": "vcb.png"
    }
  ]
}
```

## Triển khai Frontend

### 1. Component PayModal (Thu ngân)

Component `PayModal` đã được cải thiện để hỗ trợ:

- Chọn ngân hàng từ danh sách
- Tạo QR code động
- Hiển thị thông tin thanh toán
- Hướng dẫn thanh toán

### 2. Component PaymentQRModal (Khách hàng)

Component mới `PaymentQRModal` dành cho khách hàng:

- Giao diện thân thiện
- Hướng dẫn chi tiết
- Copy thông tin thanh toán
- Responsive design

## Sử dụng trong ứng dụng

### 1. Cho thu ngân

```tsx
import PayModal from "../components/thungan/modals/PayModal";

// Trong component thanh toán
<PayModal
  onClose={handleClose}
  tableName="Bàn 1"
  orderDetail={orderDetail}
  onPaySuccess={handlePaySuccess}
  onRefresh={handleRefresh}
/>;
```

### 2. Cho khách hàng

```tsx
import PaymentQRModal from "../components/KhachHang/PaymentQRModal";

// Trong component thanh toán khách hàng
<PaymentQRModal
  onClose={handleClose}
  orderId="123"
  amount={150000}
  orderInfo={orderInfo}
/>;
```

## Bảo mật và lưu ý

### 1. Bảo mật

- Thông tin ngân hàng được lưu trong biến môi trường
- QR code được tạo động cho từng giao dịch
- Không lưu thông tin thanh toán nhạy cảm

### 2. Lưu ý triển khai

- Đảm bảo HTTPS cho production
- Cấu hình CORS cho API
- Logging giao dịch thanh toán
- Backup dữ liệu đơn hàng

### 3. Testing

- Test với các ngân hàng khác nhau
- Test với các mức tiền khác nhau
- Test tính năng copy thông tin
- Test responsive trên mobile

## Troubleshooting

### 1. QR code không hiển thị

- Kiểm tra kết nối internet
- Kiểm tra cấu hình ngân hàng
- Kiểm tra log lỗi API

### 2. Thông tin không đúng

- Kiểm tra cấu hình biến môi trường
- Kiểm tra format dữ liệu
- Kiểm tra encoding UTF-8

### 3. Ứng dụng ngân hàng không nhận diện

- Đảm bảo sử dụng chuẩn VietQR
- Kiểm tra thông tin ngân hàng
- Test với ngân hàng khác

## Tài liệu tham khảo

- [VietQR Documentation](https://www.vietqr.io/)
- [QR Code Standards](https://www.iso.org/standard/62021.html)
- [Laravel QR Code Package](https://github.com/SimpleSoftwareIO/simple-qrcode)
