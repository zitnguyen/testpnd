import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import { AuthProvider } from "@/contexts/AuthProvider";
import DangNhap from "@/pages/xacthuc/dang-nhap";
import AdminRouter from "@/routers/AdminRouter";
import KHRouter from "@/routers/KHRouter";
import { NVRouter, TNRouter } from "@/routers/NV_TN_Router";
import QLDN from "@/routers/QLDNRouter";

export default function App() {
  return (
    <AuthProvider>
      <SnackbarProvider
        maxSnack={3}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<DangNhap />} />
            <Route path="/admin/*" element={<AdminRouter />} />
            <Route path="/khachhang/*" element={<KHRouter />} />
            <Route path="/nhanvien/*" element={<NVRouter />} />
            <Route path="/thungan/*" element={<TNRouter />} />
            <Route path="/quanlydoanhnghiep/*" element={<QLDN />} />
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </AuthProvider>
  );
}
