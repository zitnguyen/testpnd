/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "@/config/axios";
import { AxiosResponse } from "axios";

export interface NhanVienResponse {
  id: number;
  ho_ten: string;
  sdt: string;
  email: string;
  id_cua_hang: number;
  ten_cua_hang: string;
  id_vai_tro: number;
  ten_vai_tro: string;
  hien_thi: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateNhanVienRequest {
  ho_ten: string;
  sdt: string;
  email: string;
  mat_khau: string;
  id_cua_hang: number;
  id_vai_tro: number;
  hien_thi: boolean;
}

export interface UpdateNhanVienRequest {
  ho_ten: string;
  sdt: string;
  email: string;
  mat_khau?: string;
  id_cua_hang: number;
  id_vai_tro: number;
  hien_thi: boolean;
  created_at?: string;
  updated_at?: string;
}

/* ======== Thêm type cho nhật ký ======== */
export interface NhatKyHoatDongResponse {
  id_nhat_ky: number;
  id_tai_khoan: number;
  hanh_dong: string;
  chi_tiet: string;
  ngay_tao: string;
  created_at: string;
  updated_at: string;
  tai_khoan?: {
    id_tai_khoan: number;
    ho_ten: string;
    email: string;
  };
}

/* ================== API khớp route mới ================== */

// GET /get-staff
export function layTatCaNhanVien() {
  return http.get("/get-staff") as Promise<{ data: NhanVienResponse[] }>;
}

// GET /get-staff-theo-id/{id}
export function layNhanVienTheoId(id: number) {
  return http.get(`/get-staff-theo-id/${id}`) as Promise<{
    data: NhanVienResponse;
  }>;
}

// POST /post-staff-tao-nhan-vien-moi
export function taoNhanVien(data: CreateNhanVienRequest) {
  return http.post("/post-staff-tao-nhan-vien-moi", data) as Promise<{
    data: NhanVienResponse;
  }>;
}

// PUT /put-staff/{id}
export function capNhatNhanVien(id: number, data: UpdateNhanVienRequest) {
  return http.put(`/put-staff/${id}`, data) as Promise<{ data: any }>;
}

// DELETE /delete-staff/{id}
export function xoaNhanVien(id: number) {
  return http.delete(`/delete-staff/${id}`) as Promise<{ data: any }>;
}

// PATCH /patch-staff-cap-nhat-trang-thai/{id}
export function capNhatTrangThaiNhanVien(
  id: number,
  data: { hien_thi: boolean }
) {
  return http.patch(
    `/patch-staff-cap-nhat-trang-thai/${id}`,
    data
  ) as Promise<AxiosResponse>;
}

// PUT /put-staff-doi-mat-khau/{id}
export function doiMatKhauNhanVien(
  id: number,
  data: { current_password: string; new_password: string }
) {
  return http.put(`/put-staff-doi-mat-khau/${id}`, data) as Promise<any>;
}

/** Tìm kiếm/Lọc (BE có 2 route, tuỳ trang FE dùng hàm nào) */

// GET /get-staff-loc?keyword=...
export function locNhanVien(params?: { keyword?: string }) {
  return http.get("/get-staff-loc", { params }) as Promise<{
    data: NhanVienResponse[];
  }>;
}

// GET /get-nhan-vien-tim-kiem?keyword=...
export function timKiemNhanVien(keyword?: string) {
  const params = keyword ? { keyword } : {};
  return http.get("/get-nhan-vien-tim-kiem", { params }) as Promise<{
    data: NhanVienResponse[];
  }>;
}

export interface ApiResponse<T> {
  status?: string;
  message?: string;
  error?: boolean;
  data?: T; // nhiều API trả về trong "data"
  du_lieu?: T; // một số API trả về trong "du_lieu"
  trang_thai?: string;
  thong_bao?: string;
}

export function layTatCaNhatKyHoatDong(): Promise<
  AxiosResponse<ApiResponse<NhatKyHoatDongResponse[]>>
> {
  return http.get("/get-staff-nhat-ky");
}

export function locNhatKyHoatDong(params?: {
  keyword?: string;
  id_log?: number | string;
  user_id?: number | string;
  user_name?: string;
  email?: string;
  start_date?: string; // yyyy-mm-dd
  end_date?: string; // yyyy-mm-dd
  action_type?: string;
}): Promise<AxiosResponse<ApiResponse<NhatKyHoatDongResponse[]>>> {
  return http.get("/get-staff-nhat-ky-loc", { params });
}

const nhanVienApi = {
  layTatCaNhanVien,
  layNhanVienTheoId,
  taoNhanVien,
  capNhatNhanVien,
  xoaNhanVien,
  capNhatTrangThaiNhanVien,
  doiMatKhauNhanVien,
  locNhanVien,
  timKiemNhanVien,
  layTatCaNhatKyHoatDong,
  locNhatKyHoatDong,
};

export default nhanVienApi;
