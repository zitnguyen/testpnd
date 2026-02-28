import http from "@/config/axios";

export interface PaymentQRRequest {
  amount: number;
  order_id: string;
  bank_id?: string;
  account_no?: string;
  account_name?: string;
}

export interface PaymentQRResponse {
  qr_url: string;
  qr_svg: string;
  bank_info: { bank_id: string; account_no: string; account_name: string };
  payment_info: { amount: number; order_id: string; transfer_info: string };
}

export interface BankInfo {
  id: string;
  name: string;
  logo: string;
}

/** Tạo QR cơ bản (text → QR) */
export function taoQRCoban(data: string) {
  return http.post("/get-tao-qr", { data }) as Promise<{ data: string }>;
}

/** Tạo QR thanh toán */
export function taoQRThanhToan(data: PaymentQRRequest) {
  return http.post("/post-tao-qr-thanh-toan", data) as Promise<{
    data: { status: string; message: string; data: PaymentQRResponse };
  }>;
}

/** Lấy danh sách ngân hàng hỗ trợ */
export function layDanhSachNganHang() {
  return http.get("/get-ngan-hang-ho-tro") as Promise<{
    data: { status: string; message: string; data: BankInfo[] };
  }>;
}

const maQrApi = {
  taoQRCoban,
  taoQRThanhToan,
  layDanhSachNganHang,
};

export default maQrApi;
