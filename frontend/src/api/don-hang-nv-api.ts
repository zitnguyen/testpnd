import http from "@/config/axios";

/** Danh sách đơn chưa thanh toán cho NV */
export function nvLayDanhSachDon(params?: {
  page?: number;
  limit?: number;
  search?: string;
  table_filter?: string;
}) {
  // BE: /don-hang-nv/get-danh-sach
  return http.get(`/don-hang-nv/get-danh-sach`, { params }) as Promise<{
    data: {
      error: boolean;
      message: string;
      data: {
        current_page: number;
        data: any[];
        total: number;
        last_page: number;
        per_page: number;
        from: number | null;
        to: number | null;
      };
    };
  }>;
}

/** Cập nhật trạng thái nhiều chi tiết món (NV) */
export function nvCapNhatTrangThaiNhieuMon(data: {
  id_don_hang: number;
  items: Array<{ id_chi_tiet: number; trang_thai_che_bien: string }>;
}) {
  // BE: /don-hang-nv/put-cap-nhat-trang-thai
  return http.put(`/don-hang-nv/put-cap-nhat-trang-thai`, data) as Promise<{
    data: {
      error: boolean;
      message: string;
      data?: {
        id_don_hang: number;
        trang_thai_don_hang: string;
        so_mon_cap_nhat: number;
      };
    };
  }>;
}

export default {
  nvLayDanhSachDon,
  nvCapNhatTrangThaiNhieuMon,
};
