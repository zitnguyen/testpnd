// src/api/ban-api.ts
import http from "@/config/axios";

export interface BanAnResponse {
  id_ban_an: number;
  ten_ban: string;
  suc_chua: number;
  trang_thai: string;
  has_order?: boolean;
  order_count?: number;
  order_total?: number; // <-- number thay vì string
  id_cua_hang: number;
  created_at: string;
  updated_at: string;
}
export interface ApiResponse<T> {
  error?: boolean;
  status?: "success" | "error";
  message?: string;
  data?: T; // nhiều API của bạn bọc trong field data
  // paginator (nếu BE trả theo kiểu Laravel paginator)
  total?: number;
  per_page?: number;
}

/** Unwrap cho các API bọc { error, message, data } */
function unwrap<T>(payload: any): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload.error !== undefined ||
      payload.status !== undefined ||
      payload.message !== undefined)
  ) {
    return payload.data as T;
  }
  return payload as T;
}

/** Chuẩn hoá paginator: luôn trả { list, total, per_page } */
export function normalizePaginated<T = any>(
  payload: any
): {
  list: T[];
  total: number;
  per_page: number;
} {
  const maybeWrapped = unwrap<any>(payload);
  const root =
    maybeWrapped && Array.isArray(maybeWrapped.data)
      ? maybeWrapped
      : payload && Array.isArray(payload.data)
      ? payload
      : maybeWrapped;

  const list = root?.data ?? [];
  const total = root?.total ?? (Array.isArray(list) ? list.length : 0);
  const per_page = root?.per_page ?? (total || 10);
  return { list, total, per_page };
}

export function timKiemBan(keyword: string, page = 1, perPage = 50) {
  return http.get(`/get-ban-an-tim-kiem`, {
    params: { keyword, page, perPage },
  });
}

/** 4) Tìm kiếm (VN): ?keyword=&page=&per_page= */
export function timKiemBanVN(keyword: string, page = 1, per_page = 50) {
  return http.get<ApiResponse<{ data: BanAnResponse[] } | any>>(
    `/get-ban-an-tim-kiem-vn`,
    { params: { keyword, page, per_page } }
  );
}

/** 5) Tạo bàn */
export function taoBan(data: Partial<BanAnResponse>) {
  return http.post<ApiResponse<BanAnResponse>>(`/post-ban-an-tao`, data);
}

/** 6) Chi tiết bàn */
export function layBanTheoId(id: number) {
  return http.get<ApiResponse<BanAnResponse>>(`/get-ban-an-chi-tiet/${id}`);
}

/** 7) Cập nhật bàn */
export function capNhatBan(id: number, data: Partial<BanAnResponse>) {
  return http.put<ApiResponse<BanAnResponse>>(
    `/put-ban-an-cap-nhat/${id}`,
    data
  );
}

/** 8) Xoá bàn */
export function xoaBan(id: number) {
  return http.delete<ApiResponse<null>>(`/delete-ban-an/${id}`);
}

/** 9) Lấy trạng thái 1 bàn (map từ chi tiết) */
export async function layTrangThaiBan(tableId: number) {
  const res = await layBanTheoId(tableId);
  const data = unwrap<BanAnResponse>(res.data as any);
  const trang_thai = (data as any)?.trang_thai ?? "Không xác định";
  return {
    data: { error: false, message: "OK", data: { trang_thai } } as ApiResponse<{
      trang_thai: string;
    }>,
  };
}

export async function layTatCaBan(page = 1, per_page = 200) {
  return http.get(`/get-ban-an-lay-danh-sach`, { params: { page, per_page } });
}

export async function layBanKemDon(params?: { id_cua_hang?: number }) {
  const res = await http.get(`/get-don-hang-theo-ban`, { params });
  const payload = res.data;
  const list = Array.isArray(payload?.data) ? payload.data : [];
  return { data: list as any[] };
}

export async function layDonTheoBan(id_ban_an: number) {
  const res = await http.get(`/get-don-hang-theo-ban/${id_ban_an}`);
  const root = res.data;
  const block = root?.data ?? root ?? {};

  // Thử lấy id đơn hàng theo nhiều khoá khác nhau cho an toàn
  let id_don_hang =
    block?.id_don_hang ??
    block?.don_hang_id ??
    block?.id ??
    (typeof block?.order === "object" && (block.order.id_don_hang || block.order.id)) ??
    null;

  let items = Array.isArray(block.items)
    ? block.items
    : Array.isArray(block.chi_tiet)
    ? block.chi_tiet
    : Array.isArray(block.mon)
    ? block.mon
    : Array.isArray(block?.order_items)
    ? block.order_items
    : Array.isArray(block?.chiTietDonHangs)
    ? block.chiTietDonHangs
    : [];

  const order_count = Number(
    block.order_count ??
      items.reduce(
        (s: number, it: any) => s + Number(it.so_luong ?? it.quantity ?? 1),
        0
      )
  );

  const order_total = Number(
    block.order_total ??
      items.reduce((s: number, it: any) => {
        const qty = Number(it.so_luong ?? it.quantity ?? 1);
        const price = Number(it.don_gia ?? it.gia ?? it.price ?? 0);
        const line = Number(it.thanh_tien ?? qty * price);
        return s + line;
      }, 0)
  );

  // Fallback: nếu không có id_don_hang, thử lấy từ danh sách đơn chưa thanh toán theo cửa hàng + bàn
  if (!id_don_hang) {
    try {
      const storeIdRaw = localStorage.getItem("id_cua_hang");
      const id_cua_hang = Number(storeIdRaw) || 1; // BE bắt buộc, mặc định 1 nếu chưa có
      const unpaid = await http.get(`/get-don-hang-chua-thanh-toan`, {
        params: { id_cua_hang, id_ban_an },
      });
      const payload = unpaid?.data ?? {};
      const list =
        (Array.isArray(payload?.data) && payload.data) ||
        (Array.isArray(payload?.du_lieu) && payload.du_lieu) ||
        (Array.isArray(payload) && payload) ||
        [];
      const found = list.find(
        (d: any) => Number(d?.id_ban_an) === Number(id_ban_an)
      );
      id_don_hang = found?.id_don_hang ?? found?.id ?? id_don_hang;

      // Nếu chưa có items, thử lấy từ bản ghi found (tên khoá tuỳ BE)
      if ((!items || items.length === 0) && found) {
        const foundItems =
          (Array.isArray(found?.items) && found.items) ||
          (Array.isArray(found?.chi_tiet) && found.chi_tiet) ||
          (Array.isArray(found?.chi_tiet_don_hangs) && found.chi_tiet_don_hangs) ||
          (Array.isArray(found?.chi_tiet_don_hang) && found.chi_tiet_don_hang) ||
          (Array.isArray(found?.chiTietDonHangs) && found.chiTietDonHangs) ||
          [];
        if (foundItems.length > 0) {
          (items as any) = foundItems as any[];
        }
      }
    } catch (_e) {
      // bỏ qua nếu lỗi
    }

    // Thử thêm: đọc từ danh sách bàn nếu controller có trả current_order_id
    if (!id_don_hang) {
      try {
        const tables = await http.get(`/get-ban-an-lay-danh-sach`, {
          params: { page: 1, per_page: 200 },
        });
        const root2 = tables?.data ?? {};
        const rawList =
          (Array.isArray(root2?.data?.data) && root2.data.data) ||
          (Array.isArray(root2?.data) && root2.data) ||
          (Array.isArray(root2?.du_lieu) && root2.du_lieu) ||
          [];
        const t = rawList.find(
          (r: any) => Number(r?.id_ban_an) === Number(id_ban_an)
        );
        if (t && (t.current_order_id || t.id_don_hang)) {
          id_don_hang = t.current_order_id || t.id_don_hang;
        }
      } catch (_e2) {
        // ignore
      }
    }
  }

  // ➕ trả thêm id_don_hang
  return { id_don_hang, items, order_count, order_total };
}

export function chuyenBan(data: {
  id_ban_cu: number;
  id_ban_moi: number;
  id_don_hang: number;
}) {
  return http.post("/post-chuyen-ban", data);
}

const banApi = {
  layTatCaBan,
  layDonTheoBan,
  layBanKemDon,
  timKiemBan,
  timKiemBanVN,
  taoBan,
  layBanTheoId,
  capNhatBan,
  xoaBan,
  layTrangThaiBan,
  normalizePaginated,
  unwrap,
  chuyenBan,
};

export default banApi;
