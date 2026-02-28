import { Routes, Route, Outlet } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucNhanVien from "@/layouts/nhanvien/bo-cuc-nhan-vien";
import ThucDonNhanVien from "@/pages/nhanvienmobile/thuc-don-nhan-vien";
import DonHangNhanVien from "@/pages/nhanvienmobile/donhang/don-hang-nhan-vien";
import ChiTietDonHangNhanVien from "@/pages/nhanvienmobile/donhang/[id]/chi-tiet-don-hang-nhan-vien";
import ThongTinNhanVien from "@/pages/nhanvienmobile/thong-tin-nhan-vien";
import ChiTietNhanVien from "@/pages/nhanvienmobile/chi-tiet-nhan-vien";
import BanAnPage from "@/pages/nhanvien/ban-an";
import ManHinhThanhToan from "@/pages/thungan/man-hinh-thanh-toan";
export function NVRouter() {
  return (
    <Routes>
      <Route
        element={
          <Baoveduongdan allowedRoles={[1]}>
            <SearchProvider>
              <BoCucNhanVien />
            </SearchProvider>
          </Baoveduongdan>
        }
      >
  <Route index element={<ThucDonNhanVien />} />
  <Route path="menu" element={<ThucDonNhanVien />} />
  <Route path="menu/chitiet/:id" element={<ChiTietNhanVien />} />
  <Route path="don-hang" element={<DonHangNhanVien />} />
  <Route path="don-hang/:id" element={<ChiTietDonHangNhanVien />} />
  <Route path="ban-an" element={<BanAnPage />} />
      </Route>
    </Routes>
  );
}
/* ===== Thu ngân ===== */
export function TNRouter() {
  return (
    <Baoveduongdan allowedRoles={[3]}>
      <SearchProvider>
        <ManHinhThanhToan />
      </SearchProvider>
    </Baoveduongdan>
  );
}
