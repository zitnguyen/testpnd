import http from "@/config/axios";

export interface ThamSoTimKiem {
  q: string;
  id_cua_hang?: number;
  limit?: number;
}

// Map từ section (trong context) → endpoint API
const sectionToEndpoint: Record<string, string> = {
  menu: "menu",
  danhmuc: "danh-muc",
  donhang: "don-hang",
  banan: "ban-an",
  staff: "nhan-vien",
  thongke: "thong-ke",
};

/**
 * Hàm tìm kiếm tổng quát
 * @param section - tên section trong context (ví dụ: "danhmuc", "banan")
 * @param params - tham số tìm kiếm
 */
export async function timKiem(
  section: string,
  params: ThamSoTimKiem,
  options?: any
) {
  const endpoint = sectionToEndpoint[section] || section;
  const res = await http.get(`/${endpoint}/search`, {
    params,
    ...(options || {}),
  });
  return res.data;
}
