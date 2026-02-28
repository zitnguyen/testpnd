import http from "@/config/axios";

/** Nếu BE luôn trả { status, message, data } thì dùng khung này */
export interface GoiApi<T = any> {
  status?: string;
  message?: string;
  data?: T;
}

/** ====== Thống kê / Báo cáo ====== */

/** GET /thong-ke/get-tong-so-mon-an */
export async function layTongSoMonAn() {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-mon-an`);
  return res.data;
}

/** GET /thong-ke/get-tong-so-doanh-thu */
export async function layTongDoanhThu() {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-doanh-thu`);
  return res.data;
}

/** GET /thong-ke/get-tong-so-don-hang */
export async function layTongSoDonHang() {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-don-hang`);
  return res.data;
}

/** GET /thong-ke/get-tong-so-nhan-vien */
export async function layTongSoNhanVien() {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-nhan-vien`);
  return res.data;
}

/** GET /thong-ke/get-mon-an-thinh-hanh */
export async function layMonAnThinhHanh() {
  const res = await http.get<GoiApi>(`/thong-ke/get-mon-an-thinh-hanh`);
  return res.data;
}

/** GET /thong-ke/get-doanh-thu-hang-thang?year=YYYY&category=ID */
export async function layDoanhThuHangThang(year: string, idDanhMuc?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-doanh-thu-hang-thang`, {
    params: { year, category: idDanhMuc },
  });
  return res.data;
}

/** GET /thong-ke/get-danh-sach-nam */
export async function layDanhSachNam() {
  const res = await http.get<GoiApi<string[]>>(`/thong-ke/get-danh-sach-nam`);
  return res.data;
}

/** Danh mục phục vụ filter biểu đồ */
export async function layTatCaDanhMuc() {
  const res = await http.get<GoiApi>(`/danh-muc`);
  return res.data;
}

const thongKeApi = {
  layTongSoMonAn,
  layTongDoanhThu,
  layTongSoDonHang,
  layTongSoNhanVien,
  layMonAnThinhHanh,
  layDoanhThuHangThang,
  layDanhSachNam,
  layTatCaDanhMuc,
};

export default thongKeApi;
