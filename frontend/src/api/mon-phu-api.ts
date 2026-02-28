import http from "@/config/axios";

export type MonPhuItem = {
  id_mon_phu: number;
  ten_tuy_chon: string;
  gia_tuy_chon: number;
  gia_formatted?: string;
  active: boolean | number;
  id_doanh_nghiep?: number;
};

export type MonPhuListResponse = {
  error?: boolean;
  message?: string;
  data?: {
    current_page: number;
    data: MonPhuItem[];
    total: number;
    last_page: number;
  };
  // Some endpoints may use different keys; we normalize in the caller if needed
};

export async function layDanhSachMonPhu(
  params: {
    page?: number; // 1-indexed
    perPage?: number;
    search?: string;
    id_doanh_nghiep?: number;
    active?: number | boolean;
  } = {}
) {
  const res = await http.get("/get-mon-phu", {
    params: {
      perPage: params.perPage ?? 10,
      ...(params.search ? { search: params.search } : {}),
      ...(params.id_doanh_nghiep
        ? { id_doanh_nghiep: params.id_doanh_nghiep }
        : {}),
      ...(typeof params.active !== "undefined"
        ? { active: params.active }
        : {}),
      page: params.page ?? 1,
    },
  });
  return res.data as MonPhuListResponse;
}

export async function layMonPhuTheoId(id: number) {
  const res = await http.get(`/get-mon-phu-chi-tiet/${id}`);
  return res.data;
}

export async function taoMonPhu(data: {
  ten_tuy_chon: string;
  gia_tuy_chon: number;
  active?: number | boolean;
  id_doanh_nghiep?: number; // để tương thích cũ, nhưng không bắt buộc
  id_mon_an?: number; // tuỳ chọn nếu BE hỗ trợ gắn kèm
}) {
  const res = await http.post("/post-mon-phu", data);
  return res.data;
}

export async function capNhatMonPhu(
  id: number,
  data: {
    ten_tuy_chon: string;
    gia_tuy_chon: number;
    active?: number | boolean;
    id_doanh_nghiep?: number; // không bắt buộc
  }
) {
  const res = await http.put(`/put-mon-phu-cap-nhat/${id}`, data);
  return res.data;
}

export async function xoaMonPhu(
  id: number,
  opts?: { force?: boolean | number }
) {
  const res = await http.delete(`/delete-mon-phu/${id}`, {
    params: {
      ...(typeof opts?.force !== "undefined"
        ? { force: opts.force ? 1 : 0 }
        : {}),
    },
  });
  return res.data;
}

export default {
  layDanhSachMonPhu,
  layMonPhuTheoId,
  taoMonPhu,
  capNhatMonPhu,
  xoaMonPhu,
};
