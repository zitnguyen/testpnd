import http from "@/config/axios";

export interface CuaHangDto {
  id_cua_hang: number;
  id_doanh_nghiep: number;
  ten_cua_hang: string;
  dia_chi?: string | null;
  hinh_dai_dien?: string | null;
  mo_ta?: string | null;
  so_dien_thoai?: string | null;
  active?: boolean | number;
  ten_doanh_nghiep?: string | null;
  created_at?: string;
  updated_at?: string;
}

// Back-compat alias for existing pages
export type CuaHangResponse = CuaHangDto;

export interface Paginated<T> {
  current_page: number;
  data: T[];
  total: number;
  last_page: number;
}

/* ======== HÀM TIẾNG VIỆT ======== */

// GET /get-cua-hang (back-compat: trả về mảng đơn giản)
export async function layTatCaCuaHang() {
  const res = await http.get("/get-cua-hang", { params: { perPage: 200 } });
  const items: CuaHangDto[] = res?.data?.data?.data ?? res?.data?.data ?? [];
  return { data: items } as { data: CuaHangResponse[] };
}

// Phiên bản có phân trang đầy đủ
export function layTatCaCuaHangPhanTrang(params?: {
  perPage?: number;
  search?: string;
}) {
  return http.get("/get-cua-hang", {
    params: { perPage: params?.perPage ?? 50, search: params?.search ?? "" },
  }) as Promise<{
    data: {
      error: boolean;
      message: string;
      data: Paginated<CuaHangDto>;
    };
  }>;
}

// GET /get-cua-hang-chi-tiet/{id_cua_hang}
export function layCuaHangTheoId(id_cua_hang: number) {
  return http.get(`/get-cua-hang-chi-tiet/${id_cua_hang}`) as Promise<{
    data: { error: boolean; message: string; data: CuaHangDto };
  }>;
}

// POST /post-cua-hang
export type TaoCuaHangPayload = Omit<
  CuaHangDto,
  "id_cua_hang" | "ten_doanh_nghiep" | "created_at" | "updated_at" | "active"
> & { active?: boolean };
export function taoCuaHang(payload: TaoCuaHangPayload) {
  return http.post("/post-cua-hang", payload) as Promise<{
    data: { error: boolean; message: string; data: CuaHangDto };
  }>;
}

// PUT /put-cua-hang-cap-nhat/{id_cua_hang}
export type CapNhatCuaHangPayload = Partial<
  Omit<
    CuaHangDto,
    "id_cua_hang" | "ten_doanh_nghiep" | "created_at" | "updated_at"
  >
>;
export function capNhatCuaHang(
  id_cua_hang: number,
  payload: CapNhatCuaHangPayload
) {
  return http.put(`/put-cua-hang-cap-nhat/${id_cua_hang}`, payload) as Promise<{
    data: { error: boolean; message: string; data: CuaHangDto };
  }>;
}

// DELETE /delete-cua-hang/{id_cua_hang}
export function xoaCuaHang(id_cua_hang: number) {
  return http.delete(`/delete-cua-hang/${id_cua_hang}`) as Promise<{
    data: { error: boolean; message: string; data: CuaHangDto };
  }>;
}

const cuaHangApi = {
  layTatCaCuaHang,
  layTatCaCuaHangPhanTrang,
  layCuaHangTheoId,
  taoCuaHang,
  capNhatCuaHang,
  xoaCuaHang,
};

export default cuaHangApi;
