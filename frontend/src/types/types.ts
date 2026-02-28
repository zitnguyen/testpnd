// ========================== Cửa Hàng
export interface CuaHang {
  id_cua_hang: number;
  ten_cua_hang: string;
  dia_chi: string;
  hinh_dai_dien?: string;
  mo_ta?: string;
  created_at?: string;
  update_at?: string;
}

// ========================== Tài Khoản
export interface TaiKhoan {
  id_nguoi_dung: number;
  ho_ten: string;
  sdt: string;
  email?: string;
  mat_khau: string;
  ngay_tao: string;
  id_cua_hang: number;
  id_vai_tro: number;
  hien_thi: boolean;
}

// ========================== Vai Trò
export interface VaiTro {
  id_vai_tro: number;
  ten_vai_tro: string;
  ghi_chu?: string;
}

// ========================== Nhật Ký Hoạt Động
export interface NhatKyHoatDong {
  id_nhat_ky: number;
  id_nguoi_dung: number;
  hanh_dong: string;
  chi_tiet: string;
  ngay_tao: string;
}

// ========================== Danh Mục
export interface DanhMuc {
  id_danh_muc: number;
  ten_danh_muc: string;
  mo_ta?: string;
  ngay_tao: string;
  ngay_cap_nhat: string;
  id_cua_hang: number;
}

// ========================== Món Ăn
export interface MonAn {
  id_mon_an: number;
  id_danh_muc: number;
  ten_mon_an: string;
  mo_ta?: string;
  gia: number;
  url_hinh?: string;
  kha_dung: boolean;
  ngay_tao: string;
  ngay_cap_nhat: string;
  id_cua_hang: number;
}

// ========================== Tùy Chọn Món
export interface TuyChonMon {
  id_tuy_chon: number;
  id_mon_an: number;
  id_mon_an_phu: number;
}

// ========================== Tùy Chọn Chi Tiết Đơn
export interface TuyChonChiTietDon {
  id_tuychon_chitietdon: number;
  id_chi_tiet_don: number;
  id_tuy_chon: number;
  so_luong: number;
}

// ========================== Bàn Ăn
export interface BanAn {
  id_ban_an: number;
  ten_ban: string;
  url_ma_qr: string;
  suc_chua: number;
  trang_thai: string;
  created_at: string;
  updated_at: string;
  id_cua_hang: number;
}

// ========================== Đơn Hàng
export interface DonHang {
  id_don_hang: number;
  id_ban_an: number;
  tong_tien: number;
  ngay_tao: string;
  ngay_cap_nhat?: string;
  phi_dich_vu: number;
  vat: number;
  trang_thai_thanh_toan: string; // Sửa từ number thành string
  trang_thai_don_hang?: string; // Thêm trường này
  id_cua_hang: number;
  trang_thai_don_hang?: string;
}

// ========================== Chi Tiết Đơn Hàng
export interface ChiTietDonHang {
  id_chi_tiet_don: number;
  id_don_hang: number;
  id_mon_an: number;
  so_luong: number;
  gia: number; // Thêm trường giá
  ghi_chu?: string;
  trang_thai_che_bien: string;
  thoi_gian_phuc_vu?: string; // Đổi thành optional
  ten_mon_an?: string; // Thêm tên món ăn
  duong_dan_hinh?: string; // Thêm đường dẫn hình
}

// ========================== Thanh Toán
export interface ThanhToan {
  id_thanh_toan: number;
  id_don_hang: number;
  so_tien: number;
  phuong_thuc_thanh_toan: string;
  url_ma_qr?: string;
  ngay_tao: string;
}
