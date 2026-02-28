import http from "@/config/axios";

// DTO từ BE
export interface DanhMucDto {
  id_danh_muc: number;
  ten_danh_muc: string;
  mo_ta?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  ngay_tao?: string | null; // tương thích cấu trúc cũ
  ngay_cap_nhat?: string | null; // tương thích cấu trúc cũ
  active?: boolean;
}

// Kiểu payload khi tạo/cập nhật
export interface DanhMuc {
  id?: number | string;
  ten_danh_muc: string;
  mo_ta?: string;
  id_doanh_nghiep?: number;
}

/** Unwrap mảng danh mục từ nhiều kiểu cấu trúc khác nhau */
function unwrapList(payload: any): any[] {
  if (!payload) return [];
  // Các format thường gặp của bạn
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data?.data)) return payload.data.data; // paginator: {data:{data:[...]}}
  if (Array.isArray(payload.data)) return payload.data; // {data:[...]}
  if (Array.isArray(payload.du_lieu)) return payload.du_lieu; // {du_lieu:[...]}
  if (Array.isArray(payload.items)) return payload.items; // {items:[...]}
  return [];
}

/** Lấy tất cả danh mục (có thể thêm params) */
export async function layTatCaDanhMuc(params?: Record<string, any>) {
  const res = await http.get("/get-danh-muc", { params });
  const list = unwrapList(res.data) as DanhMucDto[];
  return { raw: res.data, list };
}

/** Lấy danh mục theo ID */
export async function layDanhMucTheoId(id: string | number) {
  const res = await http.get(`/get-danh-muc/${id}`);
  return res.data;
}

export async function taoDanhMuc(data: DanhMuc) {
  const res = await http.post("/post-danh-muc", data);
  return res.data;
}

export async function capNhatDanhMuc(
  id: string | number,
  data: Partial<DanhMuc>
) {
  const res = await http.put(`/put-danh-muc/${id}`, data);
  return res.data;
}

export async function xoaDanhMuc(id: string | number) {
  const res = await http.delete(`/delete-danh-muc/${id}`);
  return res.data;
}

/** Tìm kiếm danh mục */
export async function timKiemDanhMuc(
  keyword: string,
  extra?: Record<string, any>
) {
  const res = await http.get("/get-danh-muc-tim-kiem", {
    params: { q: keyword, keyword, ...(extra || {}) },
  });
  const list = unwrapList(res.data) as DanhMucDto[];
  return { raw: res.data, list };
}

const danhMucApi = {
  layTatCaDanhMuc,
  layDanhMucTheoId,
  taoDanhMuc,
  capNhatDanhMuc,
  xoaDanhMuc,
  timKiemDanhMuc,
};

export default danhMucApi;
