/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "@/config/axios";
import type { DonHang } from "../types/types";
import type { AxiosResponse } from "axios";
import { nvCapNhatTrangThaiNhieuMon } from "./don-hang-nv-api";

export interface OrderItem {
  id_chi_tiet?: number;
  id_chi_tiet_don?: number;
  id_don_hang: number;
  id_mon_an: number;
  ten_mon_an?: string;
  so_luong: number;
  gia: number | string;
  ghi_chu?: string | null;
  trang_thai_che_bien?: string;
  duong_dan_hinh?: string;
  thoi_gian_phuc_vu?: string;
  mon_an?: {
    id_mon_an: number;
    ten_mon_an: string;
    gia: number | string;
    url_hinh?: string;
    mo_ta?: string;
  };
}

export interface Order extends DonHang {
  id_thanh_toan?: number;
  trang_thai_don_hang?: string;
  ngay_cap_nhat?: string;
  created_at?: string;
  updated_at?: string;
  chi_tiet_don_hang?: OrderItem[];
  ban_an?: { ten_ban: string; suc_chua?: number };
}

export interface ApiResponse<T> {
  status?: string;
  message: string;
  data?: T;
  trang_thai?: string;
  thong_bao?: string;
  du_lieu?: T;
  error?: boolean;
}

export interface OrderStatusItem {
  ten_mon: string;
  duong_dan_hinh: string;
  trang_thai_che_bien: string;
}

export type TrangThaiMonResponse = {
  trang_thai: "success" | "error";
  du_lieu: OrderStatusItem[];
  thong_bao?: string;
  tong_so?: number;
};

/* ======== HÀM TIẾNG VIỆT (đã đổi endpoint) ======== */

// 0) Giỏ hàng theo bàn (nếu có dùng)
export function layGioHangTheoBan(id_ban_an: number) {
  return http.get(`/get-gio-hang/${id_ban_an}`) as Promise<{ data: any }>;
}

// 1) Đơn theo cửa hàng
export function layDonTheoCuaHang(storeId: number) {
  return http.get(`/get-danh-sach-don-hang-cua-hang/${storeId}`) as Promise<{
    data: { message: string; donhang: Order[] };
  }>;
}

// 2) Đặt đơn
export async function datDon(orderData: {
  id_ban_an: number;
  id_cua_hang: number;
  items: Array<{
    id_mon_an: number;
    so_luong: number;
    don_gia: number;
    ghi_chu?: string;
  }>;
  phi_dich_vu: number;
  vat: number;
  tong_tien: number;
}) {
  const res = await http.post(`/post-dat-hang`, orderData);
  return res.data as {
    trang_thai: string;
    thong_bao: string;
    du_lieu: {
      id_don_hang: number;
      tong_tien: number;
      phi_dich_vu: number;
      vat: number;
      so_luong_mon: number;
    };
  };
}

export function layTrangThaiMon(
  orderId: number
): Promise<AxiosResponse<TrangThaiMonResponse>> {
  return http.get<TrangThaiMonResponse>(`/get-trang-thai-mon-an/${orderId}`);
}

// 4) Cập nhật trạng thái *món ăn* (khả dụng…)
export function capNhatTrangThaiMon(orderItemId: number, payload: any) {
  return http.put(
    `/put-mon-an-cap-nhat-trang-thai/${orderItemId}`,
    payload
  ) as Promise<{ data: any }>;
}

// 5) Lấy đơn theo bàn
export function layDonTheoBan(tableId: number) {
  return http.get(`/get-don-hang-theo-ban/${tableId}`) as Promise<{
    data: ApiResponse<Order | null>;
  }>;
}

// 6) Chi tiết đơn theo id
export function layChiTietDon(orderId: number) {
  return http.get(`/get-don-hang/${orderId}`) as Promise<{
    data: ApiResponse<Order>;
  }>;
}

// Hàm chuẩn hoá: luôn trả về object đơn hàng (hoặc null) bất kể BE dùng khoá nào
export async function layChiTietDonNormalized(orderId: number): Promise<Order | null> {
  const res = await http.get(`/get-don-hang/${orderId}`);
  const root = res?.data ?? null;
  const order =
    (root?.data as any)?.data ??
    (root?.data as any)?.du_lieu ??
    (root?.data as any) ??
    (root as any)?.du_lieu ??
    (root as any)?.order ??
    null;
  return (order as Order) ?? null;
}

// 7) Cập nhật trạng thái thanh toán
export function capNhatTrangThaiThanhToan(
  orderId: number,
  status: string,
  paymentData?: {
    payment_method?: string;
    amount_received?: number;
    change_amount?: number;
  }
) {
  return http.put(`/put-don-hang-cap-nhat-thanh-toan/${orderId}`, {
    trang_thai_thanh_toan: status,
    ...paymentData,
  }) as Promise<{
    data: ApiResponse<{
      id_don_hang: number;
      trang_thai_thanh_toan: string;
      tien_thua?: number;
    }>;
  }>;
}

// 8) Cập nhật trạng thái đơn (đang chế biến/đã phục vụ…)
export function capNhatTrangThaiDon(id: number, displayStatus: string) {
  const status_code = mapHienThiSangMa(displayStatus);
  return http.put(`/put-don-hang-cap-nhat-trang-thai/${id}`, {
    status_code,
    status_text: displayStatus,
  }) as Promise<any>;
}

// 9) Cập nhật items của đơn (số lượng, ghi chú…)
export function capNhatDon(orderId: number, data: Partial<Order>) {
  return http.put(`/put-don-hang-cap-nhat-items/${orderId}`, data) as Promise<{
    data: ApiResponse<Order>;
  }>;
}

// 10) Đơn chưa thanh toán (theo cửa hàng, tuỳ chọn theo bàn)
export async function layDonChuaThanhToan(
  id_cua_hang: number,
  id_ban_an?: number
) {
  const res = await http.get(`/get-don-hang-chua-thanh-toan`, {
    params: { id_cua_hang, id_ban_an },
  });
  return res.data as { status?: string; message: string; data?: any };
}

export function luuHoaDonTam(payload: any) {
  return http.post("/post-hoa-don-tam", payload);
}

// 11) Xóa món khỏi đơn hàng
export function xoaMon(idChiTiet: number | string) {
  // Thử đường dẫn này:
  return http.delete(`/delete-chi-tiet-don-hang/${idChiTiet}`);
}

// 12) Cập nhật số lượng món ăn
export function capNhatSoLuong(idChiTiet: number | string, soLuong: number) {
  // ⚠️ Lưu ý: Đường dẫn API này cũng cần khớp với Backend
  return http.put(`/put-cap-nhat-so-luong/${idChiTiet}`, { 
    so_luong: soLuong 
  });
}



/* helper */
function mapHienThiSangMa(s: string) {
  switch (s) {
    case "Chờ chế biến":
    case "Cho":
      return 1;
    case "Đang chế biến":
      return 3;
    case "Đã phục vụ":
      return 4;
    case "Đã huỷ món":
    case "Đã hủy món":
      return 5;
    default:
      return 0;
  }
}

export function nvLayDanhSachDon(params?: {
  page?: number;
  limit?: number;
  search?: string;
  table_filter?: string;
  id_cua_hang?: number; // BẮT BUỘC có khi BE yêu cầu
}) {
  return http.get("/don-hang-nv/get-danh-sach", { params }) as Promise<{
    data: {
      // BE có thể trả data hoặc du_lieu
      data?: { data: Order[]; total: number; current_page: number };
      du_lieu?: { data: Order[]; total: number; current_page: number };
      message?: string;
      error?: boolean;
    };
  }>;
}

export function nvCapNhatTrangThaiDon(data: {
  id_don_hang: number;
  trang_thai: string;
}) {
  return http.put("/don-hang-nv/put-cap-nhat-trang-thai", data) as Promise<{
    data: any;
  }>;
}

export function huyDon(idDonHang: number | string, lyDo: string) {
  return http.put(`/put-huy-don-hang/${idDonHang}`, {
    li_do_huy: lyDo 
  });
}

const orderApi = {
  layGioHangTheoBan,
  layDonTheoCuaHang,
  datDon,
  luuHoaDonTam,
  layTrangThaiMon,
  capNhatTrangThaiMon,
  layDonTheoBan,
  layChiTietDon,
  layChiTietDonNormalized,
  capNhatTrangThaiThanhToan,
  capNhatTrangThaiDon,
  capNhatDon,
  layDonChuaThanhToan,
  nvLayDanhSachDon,
  nvCapNhatTrangThaiNhieuMon,
  xoaMon,
  capNhatSoLuong,
  huyDon,
};

export default orderApi;
