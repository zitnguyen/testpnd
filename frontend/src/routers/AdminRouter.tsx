import { Routes, Route, Navigate } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucQuanTri from "@/layouts/admin/bo-cuc-quan-tri";

import QuanLyDanhMuc from "@/pages/danhmuc/quan-ly-danh-muc";
import ThemDanhMuc from "@/pages/danhmuc/them-danh-muc";
import QuanLyThucDon from "@/pages/thucdon/quan-ly-thuc-don";
// ❌ KHÔNG import trang thêm món ở router cửa hàng
// import ThemMonAn from "@/pages/thucdon/them-mon-an";
import QuanLyNhanVien from "@/pages/nhanvien/quan-ly-nhan-vien";
import QuanLyDonHang from "@/pages/donhang/quan-ly-don-hang";
import ChiTietDonHang from "@/pages/donhang/[id]/chi-tiet-don-hang";
import QuanLyBanAn from "@/pages/quanlybanan/quan-ly-ban-an";
import ThongKe from "@/pages/thongke/thong-ke";
import NhatKyHoatDong from "@/pages/nhanvien/nhatkyhoatdong/nhat-ky-hoat-dong";

export default function AdminRouter() {
  return (
    <Routes>
      {/* Guard chỉ cho role 2 */}
      <Route
        element={
          <Baoveduongdan allowedRoles={[2]}>
            <SearchProvider>
              <BoCucQuanTri />
            </SearchProvider>
          </Baoveduongdan>
        }
      >
        <Route index element={<Navigate to="don-hang" replace />} />
        <Route path="don-hang" element={<QuanLyDonHang />} />
        <Route path="don-hang/:id" element={<ChiTietDonHang />} />
        <Route path="quanlybanan" element={<QuanLyBanAn />} />
        <Route path="quanlydanhmuc" element={<QuanLyDanhMuc />} />
        <Route path="quanlydanhmuc/themDanhMuc" element={<ThemDanhMuc />} />
        <Route path="quanlydanhmuc/suaDanhMuc" element={<ThemDanhMuc />} />
        <Route path="menu" element={<QuanLyThucDon />} />
        {/* ❌ Gỡ route thêm món ở đây để role 2 không truy cập được */}
        {/* <Route path="quanlymenu/themMon" element={<ThemMonAn />} /> */}
        <Route path="staff" element={<QuanLyNhanVien />} />
        <Route path="staff/activityLog" element={<NhatKyHoatDong />} />
        <Route path="thongke" element={<ThongKe />} />
      </Route>
    </Routes>
  );
}
