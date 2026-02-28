import http from "@/config/axios";

// ===== HÀM TIẾNG VIỆT =====

// Lấy danh sách món (search, lọc danh mục, phân trang)

export async function layTatCaMonAnChuan(
  searchTerm?: string,
  categoryId?: number,
  page = 1,
  limit = 10
) {
  const raw = await layTatCaMonAn(searchTerm, categoryId, page, limit);
  const items =
    (Array.isArray(raw?.data?.data) && raw.data.data) ||
    (Array.isArray(raw?.data) && raw.data) ||
    (Array.isArray(raw?.du_lieu?.data) && raw.du_lieu.data) ||
    (Array.isArray(raw?.du_lieu) && raw.du_lieu) ||
    (Array.isArray(raw) && raw) ||
    [];
  const total =
    raw?.total ?? raw?.data?.total ?? raw?.du_lieu?.total ?? items.length;

  return { items, total };
}
export async function layTatCaMonAn(
  searchTerm?: string,
  categoryId?: number,
  page: number = 1,
  limit?: number
) {
  // Chuẩn hoá theo BE hiện tại:
  // - GET /get-mon-an -> { data: [...] }
  // - GET /get-mon-an-theo-danh-muc/{id_danh_muc} -> { data: [...] }
  // - GET /get-mon-an-tim-kiem?ten_mon_an=...&id_danh_muc=... -> { data: [...] }

  if (searchTerm) {
    const res = await http.get(`/get-mon-an-tim-kiem`, {
      params: {
        ten_mon_an: searchTerm,
        ...(categoryId ? { id_danh_muc: categoryId } : {}),
      },
    });
    return res.data;
  }

  if (categoryId) {
    const res = await http.get(`/get-mon-an-theo-danh-muc/${categoryId}`);
    return res.data;
  }

  const res = await http.get(`/get-mon-an`);
  return res.data;
}

// Lấy chi tiết theo ID (kèm tùy chọn)
export async function layMonAnTheoId(id_mon_an: number) {
  const res = await http.get(`/get-mon-an-chi-tiet/${id_mon_an}`);
  return res.data;
}

// Lấy “món thêm” (danh mục 11)
export async function layMonThemOptions(page = 1, limit = 200) {
  const res = await http.get(
    `/get-mon-an-theo-danh-muc/11?page=${page}&limit=${limit}`
  );
  return res.data;
}

// Cập nhật trạng thái khả dụng (hoặc các field khác)
export async function capNhatTrangThaiMonAn(id: number, kha_dung: boolean) {
  // BE dùng field 'active' thay vì 'kha_dung'
  const res = await http.put(`/put-mon-an-cap-nhat/${id}`, {
    active: kha_dung ? 1 : 0,
  });
  return res.data;
}

// ===== Store-specific APIs =====
/** Lấy danh sách món của cửa hàng theo mapping TrangThaiMonAn */
export async function layMonAnCuaHangTheoMapping(id_cua_hang: number) {
  const res = await http.get(
    `/get-mon-an-cua-hang-theo-trang-thai/${id_cua_hang}`
  );
  return res.data;
}

/** Nhận (import) danh sách món về cửa hàng */
export async function nhanMonVeCuaHang(
  id_cua_hang: number,
  mon_an_ids: number[]
) {
  const res = await http.post(`/post-cua-hang-nhan-mon`, {
    id_cua_hang,
    mon_an_ids,
  });
  return res.data;
}

/** Gỡ (xóa) một món khỏi cửa hàng - chỉ xóa mapping, không xóa món gốc */
export async function xoaMonKhoiCuaHang(
  id_cua_hang: number,
  id_mon_an: number
) {
  const res = await http.delete(
    `/delete-cua-hang-mon/${id_cua_hang}/${id_mon_an}`
  );
  return res.data;
}

// ===== CRUD MÓN ĂN =====
/** Thêm món */
export function taoMonAn(formData: FormData) {
  return http.post("/post-mon-an", formData) as Promise<{ data: any }>;
}

/** Cập nhật món */
export function capNhatMonAn(id: number, formData: FormData) {
  // Dùng method spoofing để tránh lỗi parse multipart với PUT trên một số server
  return http.post(
    `/put-mon-an-cap-nhat/${id}?_method=PUT`,
    formData
  ) as Promise<{
    data: any;
  }>;
}

/** Xóa món — CHỈ dùng nếu backend có route delete */
export function xoaMonAn(id: number) {
  // Nếu BE đã thêm: Route::delete('/delete-mon-an/{id}', ...)
  return http.delete(`/delete-mon-an/${id}`) as Promise<{ data: any }>;
}

/** Gán (sync) món phụ cho món ăn */
export async function ganMonPhu(monAnId: number, monPhuIds: number[]) {
  const res = await http.post(`/post-mon-an-gan-mon-phu/${monAnId}`, {
    mon_phu_ids: monPhuIds,
  });
  return res.data;
}

export default {
  layTatCaMonAnChuan,
  layTatCaMonAn,
  layMonAnTheoId,
  layMonThemOptions,
  capNhatTrangThaiMonAn,
  taoMonAn,
  capNhatMonAn,
  ganMonPhu,
  xoaMonAn,
  layMonAnCuaHangTheoMapping,
  nhanMonVeCuaHang,
  xoaMonKhoiCuaHang,
};
