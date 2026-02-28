// BoCucNhanVien.tsx
import React, { useEffect, useMemo, useState } from "react";
import Footer from "@/components/Footer";
import { Snackbar } from "@mui/material";
import { Link, Outlet, useLocation } from "react-router-dom";
import AdminHeader from "@/components/admin/tieu-de-quan-tri";
import { SearchProvider } from "@/contexts/SearchContext";

type NavItem = { path: string; label: string; icon: React.ReactNode };

const NAV_ITEMS: NavItem[] = [
  { path: "/nhanvien/don-hang", label: "Đơn hàng", icon: <span>📋</span> },
  { path: "/nhanvien/menu", label: "Món ăn", icon: <span>🍽️</span> },
  { path: "/nhanvien/ban-an", label: "Bàn ăn", icon: <span>🟪</span> },
];

const BoCucNhanVien: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false); // mobile
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  // NEW: thu gọn sidebar desktop (nhớ vào localStorage)
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem("nv_sidebar_collapsed") === "1";
  });
  const toggleCollapsed = () => {
    setCollapsed((v) => {
      const next = !v;
      localStorage.setItem("nv_sidebar_collapsed", next ? "1" : "0");
      return next;
    });
  };

  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const getBtnClass = (active: boolean) =>
    [
      "w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200",
      "flex items-center gap-3",
      active
        ? "bg-orange-50 border-orange-200 border text-orange-600 shadow-sm"
        : "hover:bg-orange-50 hover:border-orange-200 border border-transparent text-gray-700 hover:text-orange-600 hover:shadow-sm",
    ].join(" ");

  // margin-left cho header + main khi thu gọn/mở rộng
  const mlClass = collapsed ? "lg:ml-16" : "lg:ml-56";

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <SearchProvider>
      <div className="bg-gray-100 min-h-screen flex flex-col">
        <aside
          className={[
            "hidden lg:flex fixed top-0 left-0 h-full bg-white shadow-lg z-50 border-r border-gray-200",
            "transition-all duration-300",
            collapsed ? "w-16" : "w-56",
          ].join(" ")}
        >
          <div className="relative flex flex-col h-full w-full">
            <div className="flex items-center h-16 px-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100">
              <img
                src="/logo.jpg"
                alt="logo"
                className="h-8 w-8 rounded-full border-2 border-orange-300 shadow-md"
              />
              {!collapsed && (
                <div className="ml-2">
                  <h2 className="font-bold text-orange-600 text-sm">
                    T3 Restaurant
                  </h2>
                </div>
              )}
            </div>

            <nav className="flex-1 px-2 py-6 space-y-2">
              {NAV_ITEMS.map((it) => {
                const active = isActive(it.path);
                return (
                  <Link
                    key={it.path}
                    to={it.path}
                    title={collapsed ? it.label : undefined}
                  >
                    <button className={getBtnClass(active)}>
                      <span className="text-base">{it.icon}</span>
                      {/* Ẩn chữ khi thu gọn */}
                      <span className={collapsed ? "hidden" : "block"}>
                        {it.label}
                      </span>
                    </button>
                  </Link>
                );
              })}
            </nav>

            <div className="px-4 py-4 border-t border-gray-100 bg-gray-50">
              {!collapsed && (
                <p className="text-xs text-gray-400 text-center">
                  © 2025 T3 Restaurant
                </p>
              )}
            </div>
            <button
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
              className="hidden lg:flex items-center justify-center absolute top-1/2 -right-3 translate-y-[-50%]
                         h-8 w-8 rounded-full bg-white border border-black-300 shadow-sm hover:shadow
                         text-gray-600"
            >
              {collapsed ? "›" : "‹"}
            </button>
          </div>
        </aside>

        {/* ===== Mobile overlay ===== */}
        <div
          className={`fixed inset-0 z-40 bg-black/30 transition lg:hidden ${
            menuOpen ? "" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMenuOpen(false)}
        />

        {/* ===== Mobile Sidebar ===== */}
        <aside
          className={`fixed top-0 left-0 h-full w-56 bg-white shadow-xl z-50 transform transition-transform duration-300 lg:hidden ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="logo"
                  className="h-8 w-8 rounded-full border-2 border-orange-300 shadow-md"
                />
                <span className="font-bold text-orange-600 text-lg">
                  T3 Restaurant
                </span>
              </div>
              <button
                className="text-gray-500 text-2xl font-bold hover:text-orange-600 transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                &times;
              </button>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2">
              {NAV_ITEMS.map((it) => {
                const active = isActive(it.path);
                return (
                  <Link
                    key={it.path}
                    to={it.path}
                    onClick={() => setMenuOpen(false)}
                  >
                    <button className={getBtnClass(active)}>
                      <span className="text-base">{it.icon}</span>
                      <span>{it.label}</span>
                    </button>
                  </Link>
                );
              })}
            </nav>

            <div className="px-4 py-4 border-t border-gray-100 bg-gray-50">
              <p className="text-xs text-gray-400 text-center">
                © 2025 T3 Restaurant
              </p>
            </div>
          </div>
        </aside>

        {/* Header dính — đẩy theo độ rộng sidebar */}
        <div className={`sticky top-0 z-30 ${mlClass}`}>
          <AdminHeader />
        </div>

        {/* Main content — đẩy theo độ rộng sidebar */}
        <main className={`px-1 py-1 md:px-8 ${mlClass}`}>
          {/* Nút mở menu (mobile) — bạn có thể đặt trong AdminHeader nếu muốn */}
          {/* <button className="lg:hidden btn" onClick={() => setMenuOpen(true)}>☰</button> */}
          <Outlet />
        </main>

        {/* Logout Modal (giữ nguyên) */}
        {logoutModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setLogoutModalOpen(false)}
            />
            <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6">
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-3xl">⚠️</span>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900">
                  Xác nhận đăng xuất
                </h3>
                <p className="text-gray-600">
                  Bạn có chắc chắn muốn đăng xuất khỏi hệ thống không?
                </p>
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setLogoutModalOpen(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                  >
                    Đăng xuất
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={2000}
          onClose={() => setSnackbarOpen(false)}
          message="Đã cập nhật trạng thái món ăn!"
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        />

        <Footer />
      </div>
    </SearchProvider>
  );
};

export default BoCucNhanVien;
