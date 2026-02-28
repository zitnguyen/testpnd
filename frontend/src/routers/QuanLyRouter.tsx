import QuanLyNhanSu from "../pages/quanly/quan-ly-nhan-vien";
import QuanLySanPham from "../pages/quanly/quan-ly-san-pham";
import QuanLyTaiKhoan from "../pages/quanly/quan-ly-tai-khoan";
import { Routes, Route, Navigate } from "react-router-dom";
import BoCucQuanLy from "@/layouts/quanly/bo-cuc-quan-ly";
import ThongKeDonHang from "../pages/quanly/thong-ke";
import QuanLyCuaHang from "../pages/quanly/quan-ly-cua-hang";

export default function QuanLyRouter() {
  return (
    <Routes>
      <Route element={<BoCucQuanLy />}>
        <Route index element={<QuanLyTaiKhoan />} />
        <Route path="cua-hang" element={<QuanLyCuaHang />} />
        <Route path="san-pham" element={<QuanLySanPham />} />
        <Route path="quan-ly-tai-khoan" element={<QuanLyTaiKhoan />} />
        <Route path="nhan-su" element={<QuanLyNhanSu />} />
        <Route path="thong-ke" element={<ThongKeDonHang />} />
      </Route>
      <Route path="*" element={<Navigate to="/quanly/quan-ly-tai-khoan" replace />} />
    </Routes>
  );
}