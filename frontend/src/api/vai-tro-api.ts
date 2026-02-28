import http from "@/config/axios";

export interface VaiTroResponse {
  id_vai_tro: number;
  ten_vai_tro: string;
  ghi_chu?: string;
  created_at?: string;
  update_at?: string;
}

// GET /get-vai-tro
export function layTatCaVaiTro() {
  return http.get("/get-vai-tro") as Promise<{ data: VaiTroResponse[] }>;
}

/* BE chưa có /get-vai-tro/{id}, nên tạm bỏ hàm layVaiTroTheoId 
   hoặc để sau khi bổ sung route mới */
const vaiTroApi = {
  layTatCaVaiTro,
};

export default vaiTroApi;
