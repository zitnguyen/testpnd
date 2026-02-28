import http from "@/config/axios";

export interface MonAnNV {
  id_mon_an: number;
  ten_mon_an: string;
  gia: number;
  mo_ta?: string;
  url_hinh?: string;
  kha_dung: number;
  id_danh_muc?: number;
}

// Helper parse an toàn
function unwrap<T>(res: any, fallback?: any): T {
  return (res?.data?.data ?? res?.data?.du_lieu ?? res?.data ?? fallback) as T;
}

export async function layDanhSachMonAnNV(params?: {
  search?: string;
  category_id?: number | string;
  page?: number;
  sort?: string;
}) {
  const res = await http.get("/mon-an-nv/get-danh-sach", { params });
  const raw = res.data; // Laravel paginate format

  return {
    data: raw.data as MonAnNV[], // mảng món ăn
    total: raw.total, // tổng số món
    current_page: raw.current_page, // trang hiện tại
  };
}

export async function layMonAnNVTheoId(id_mon_an: number) {
  const res = await http.get("/mon-an-nv/get-chi-tiet", {
    params: { id: id_mon_an },
  });
  return unwrap<MonAnNV>(res);
}

export async function capNhatTrangThaiMonNV(
  id_mon_an: number,
  kha_dung: number
) {
  const res = await http.put(
    "/mon-an-nv/put-cap-nhat-trang-thai",
    { kha_dung },
    { params: { id: id_mon_an } }
  );
  // BE trả lại { data: mon } sau cập nhật → cập nhật state ngay, tránh trống dữ liệu
  return unwrap<MonAnNV>(res);
}

const monAnNvApi = {
  layDanhSachMonAnNV,
  layMonAnNVTheoId,
  capNhatTrangThaiMonNV,
};
export default monAnNvApi;
