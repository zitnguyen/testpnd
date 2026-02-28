import {
  Menu as MenuIcon,
  Category as CategoryIcon,
  ShoppingCart as ShoppingCartIcon,
  Hotel as HotelIcon,
  People as PeopleIcon,
  BarChart as BarChartIcon,
  ChevronLeft as ChevronLeftIcon,
} from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { useSearch } from "../../contexts/SearchContext";
import React from "react";
import { useAuth } from "@/contexts/AuthProvider";

const menuItems = [
  {
    icon: <ShoppingCartIcon fontSize="small" />,
    label: "Đơn hàng",
    url: "/admin/don-hang",
    section: "donhang",
  },
  {
    icon: <MenuIcon fontSize="small" />,
    label: "Menu",
    url: "/admin/menu",
    section: "menu",
  },
  {
    icon: <CategoryIcon fontSize="small" />,
    label: "Danh mục",
    url: "/admin/quanlydanhmuc",
    section: "danhmuc",
  },
  {
    icon: <HotelIcon fontSize="small" />,
    label: "Bàn ăn",
    url: "/admin/quanlybanan",
    section: "banan",
  },
  {
    icon: <PeopleIcon fontSize="small" />,
    label: "Nhân viên",
    url: "/admin/staff",
    section: "staff",
  },
  {
    icon: <BarChartIcon fontSize="small" />,
    label: "Thống kê",
    url: "/admin/thongke",
    section: "thongke",
  },
];

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

export default function ThanhBenQuanTri({
  collapsed,
  setCollapsed,
}: AdminSidebarProps) {
  const { setCurrentSection, setSearchQuery } = useSearch();
  const { user, isLoading } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    const found = menuItems.find((item) =>
      location.pathname.startsWith(item.url)
    );
    if (found) {
      setCurrentSection(found.section);
      setSearchQuery("");
    }
  }, [location.pathname]);

  return (
    <aside
      className={`relative ${
        collapsed ? "w-20" : "w-60"
      } bg-white border-r-2 border-gray-300 text-gray-800 shadow-lg flex flex-col transition-all duration-300`}
    >
      {/* Header */}
      <div className="p-4 flex items-center gap-2">
        <div className="w-10 h-10 rounded-full border flex items-center justify-center bg-gray-100 text-black">
          👤
        </div>
        {!collapsed && (
          <span className="font-semibold text-lg">
            {isLoading ? "Đang tải..." : user?.ho_ten || "Tài khoản"}
          </span>
        )}
      </div>

      {/* Toggle */}
      <div
        title={collapsed ? "Mở menu" : "Thu gọn menu"}
        className={`absolute top-1/2 -translate-y-1/2 right-[-12px] bg-white rounded-full shadow p-1 cursor-pointer border transition-transform duration-300 ${
          collapsed ? "rotate-180" : ""
        }`}
        onClick={() => setCollapsed(!collapsed)}
      >
        <ChevronLeftIcon className="text-gray-600" />
      </div>

      {/* Menu */}
      <ul className="mt-1">
        {menuItems.map((item, idx) => {
          const isActive = location.pathname.startsWith(item.url);
          return (
            <Link
              to={item.url}
              key={idx}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition rounded-md mx-2 my-1 ${
                isActive
                  ? "bg-[#DE6604] text-white shadow-lg"
                  : "hover:bg-[#DE6604] hover:text-white hover:translate-x-2"
              }`}
              onClick={() => {
                setCurrentSection(item.section);
                setSearchQuery("");
              }}
            >
              {item.icon}
              {!collapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </ul>
    </aside>
  );
}
