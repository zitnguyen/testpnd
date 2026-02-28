import { Routes, Route, Outlet } from "react-router-dom";
import Header from "@/components/khachhang/dau-trang-di-dong";
import CuoiTrangDiDong from "@/components/khachhang/cuoi-trang-di-dong";
import MenuScreen from "@/pages/khachhang/man-hinh-thuc-don";
import ChiTietMonAn from "@/pages/khachhang/chi-tiet-mon-an";
import GioHangScreen from "@/pages/khachhang/man-hinh-gio-hang";
import DonHangScreen from "@/pages/khachhang/man-hinh-don-hang";
import { TTLWorker } from "@/api/dang-nhap-api";

export default function KHRouter() {
  return (
    <>
      <Header />
      <TTLWorker />
      <Routes>
        <Route path="mon-an" element={<Outlet />}>
          <Route index element={<MenuScreen />} />
          <Route path=":id" element={<ChiTietMonAn />} />
        </Route>
        <Route path="gio-hang" element={<GioHangScreen />} />
        <Route path="don-hang" element={<DonHangScreen />} />
        <Route
          path="/khachhang/mon-an/loc-theo-danh-muc/:id_danh_muc"
          element={<MenuScreen />}
        />
      </Routes>
      <CuoiTrangDiDong />
    </>
  );
}
