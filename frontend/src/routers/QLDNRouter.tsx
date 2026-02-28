import { Routes, Route, Navigate } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucQuanLy from "@/layouts/QLDN/bo-cuc-quan-ly-doanh-nghiep";

import QuanLyCuaHang from "@/pages/quanlydoanhnghiep/quan-ly-cua-hang";
import QuanLyNhanSu from "@/pages/quanlydoanhnghiep/quan-ly-nhan-vien";
import QuanLyDanhMuc from "@/pages/quanlydoanhnghiep/quan-ly-danh-muc-doanh-nghiep";
import QuanLyThucDon from "@/pages/quanlydoanhnghiep/quan-ly-mon-an-doanh-nghiep";
import ThemMonAn from "@/pages/thucdon/them-mon-an";
import QuanLyMonKem from "@/pages/monkem/quan-ly-mon-kem";

export default function QuanLyRouter() {
  return (
    <Routes>
      {/* Guard cho role 4 và role 6 (doanh nghiệp) */}
      <Route
        element={
          <Baoveduongdan allowedRoles={[4, 6]}>
            <SearchProvider>
              <BoCucQuanLy />
            </SearchProvider>
          </Baoveduongdan>
        }
      >
        <Route index element={<QuanLyCuaHang />} />
        <Route path="cuahang" element={<QuanLyCuaHang />} />
        <Route path="danh-muc" element={<QuanLyDanhMuc />} />
        <Route path="mon-kem" element={<QuanLyMonKem />} />
        <Route path="mon-an" element={<QuanLyThucDon />} />
        <Route path="mon-an/them" element={<ThemMonAn />} />
        <Route path="nhan-su" element={<QuanLyNhanSu />} />
      </Route>

      <Route path="*" element={<Navigate to="/quanlydoanhnghiep" replace />} />
    </Routes>
  );
}
