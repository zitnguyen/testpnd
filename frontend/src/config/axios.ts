import axios from "axios";
import { rememberIsOn, rememberRefresh } from "@/api/dang-nhap-api";

// Ưu tiên lấy từ env để phù hợp các môi trường (http/https, domain khác, cổng khác)
export const base_url =
  (import.meta as any)?.env?.VITE_API_URL || "http://localhost:8000/api/";
export const base_url_img = "http://localhost:8000/storage/";

const axiosInstance = axios.create({
  baseURL: base_url,
  withCredentials: true,
});

export function goiGonTTL(val: any) {
  if (!val) return val;
  try {
    const parsed = JSON.parse(val);
    if (parsed && typeof parsed === "object" && "v" in parsed) return parsed.v;
    return parsed;
  } catch {
    return val;
  }
}

export function chuyenSoNguyen(v: any) {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(goiGonTTL(v));
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}

export const unwrapTTL = goiGonTTL; // deprecated alias
export const toInt = chuyenSoNguyen; // deprecated alias

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      (config.headers as any).Authorization = `Bearer ${token}`;
    }

    // Gia hạn "ghi nhớ" mỗi lần có hoạt động
    if (rememberIsOn()) {
      rememberRefresh();
    }

    const url = config.url || "";
    if (url.startsWith("thong-ke/") || url.includes("/thong-ke/")) {
      const raw = localStorage.getItem("id_cua_hang");
      const idCuaHang = chuyenSoNguyen(raw);
      if (idCuaHang) {
        config.params = {
          ...(config.params || {}),
          id_cua_hang: idCuaHang,
        };
      }
    }

    if (config.params && typeof config.params === "object") {
      for (const k of Object.keys(config.params)) {
        const raw = (config.params as any)[k];
        const val =
          k === "id_cua_hang" || k === "year" || k === "category"
            ? chuyenSoNguyen(raw)
            : goiGonTTL(raw);

        if (k === "category" && (val === 0 || val === undefined)) {
          delete (config.params as any)[k];
        } else {
          (config.params as any)[k] = val;
        }
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default axiosInstance;
