import http from "@/config/axios";

export interface DoanhNghiepDto {
  id_doanh_nghiep: number;
  ten_doanh_nghiep: string;
  dia_chi?: string;
  mo_ta?: string;
  so_dien_thoai?: string;
  active?: boolean | number;
  created_at?: string;
  updated_at?: string;
}

export type PaginatedResponse<T> = {
  current_page: number;
  data: T[];
  total: number;
  last_page: number;
};

export async function layTatCaDoanhNghiep(
  params: {
    perPage?: number;
    page?: number;
    search?: string;
  } = {}
) {
  const res = await http.get("/get-doanh-nghiep", {
    params: {
      perPage: params.perPage ?? 10,
      page: params.page ?? 1,
      ...(params.search ? { search: params.search } : {}),
    },
  });
  return res.data as {
    data?: PaginatedResponse<DoanhNghiepDto>;
    trang_thai?: string;
    du_lieu?: PaginatedResponse<DoanhNghiepDto>;
  };
}

export async function layDoanhNghiepTheoId(id_doanh_nghiep: number) {
  const res = await http.get(`/get-doanh-nghiep-chi-tiet/${id_doanh_nghiep}`);
  return res.data as { data?: DoanhNghiepDto } | DoanhNghiepDto;
}

export async function taoDoanhNghiep(
  data: Partial<DoanhNghiepDto> & { ten_doanh_nghiep: string }
) {
  const res = await http.post("/post-doanh-nghiep", data);
  return res.data;
}

export async function capNhatDoanhNghiep(
  id_doanh_nghiep: number,
  data: Partial<DoanhNghiepDto>
) {
  const res = await http.put(
    `/put-doanh-nghiep-cap-nhat/${id_doanh_nghiep}`,
    data
  );
  return res.data;
}

export async function xoaDoanhNghiep(id_doanh_nghiep: number) {
  const res = await http.delete(`/delete-doanh-nghiep/${id_doanh_nghiep}`);
  return res.data;
}

export async function timKiemDoanhNghiep(
  q: string,
  params: { perPage?: number } = {}
) {
  const res = await http.get("/get-doanh-nghiep-tim-kiem", {
    params: { q, perPage: params.perPage ?? 10 },
  });
  return res.data as {
    du_lieu?: PaginatedResponse<DoanhNghiepDto>;
    tong_so?: number;
  };
}

// Helper: Lấy id doanh nghiệp đầu tiên (tiện cho các trang cần định danh DN của user)
export async function layIdDoanhNghiepDauTien(): Promise<number | null> {
  try {
    const resp = await layTatCaDoanhNghiep({ perPage: 1 });
    const p = (resp?.data || (resp as any)?.du_lieu) as
      | PaginatedResponse<DoanhNghiepDto>
      | undefined;
    const first = p?.data?.[0];
    return first?.id_doanh_nghiep ?? null;
  } catch {
    return null;
  }
}

export default {
  layTatCaDoanhNghiep,
  layDoanhNghiepTheoId,
  taoDoanhNghiep,
  capNhatDoanhNghiep,
  xoaDoanhNghiep,
  timKiemDoanhNghiep,
  layIdDoanhNghiepDauTien,
};
