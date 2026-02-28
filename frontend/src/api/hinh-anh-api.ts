import http from "@/config/axios";

export async function layDuongDanHinhHopLe(
  duongDanHinh?: string
): Promise<string> {
  if (!duongDanHinh) return "/no-image.png";

  const fullUrl = duongDanHinh.startsWith("http")
    ? duongDanHinh
    : `${http.defaults.baseURL}${duongDanHinh}`;

  try {
    await http.head(fullUrl, { responseType: "blob" });
    return fullUrl;
  } catch {
    return "/no-image.png";
  }
}
const hinhAnhApi = {
  layDuongDanHinhHopLe,
};
export default hinhAnhApi;
