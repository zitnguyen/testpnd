import React from "react";
import { Link, useLocation } from "react-router-dom";

import {
  Storefront,
  Category,
  RestaurantMenu,
  People,
  BarChart,
  ChevronLeft as ChevronLeftIcon,
} from "@mui/icons-material";
import { useAuth } from "@/contexts/AuthProvider";
const navItems = [
  {
    icon: <Storefront fontSize="small" />,
    label: "Cửa hàng",
    url: "/quanlydoanhnghiep",
    section: "cuahang",
  },
  {
    icon: <Category fontSize="small" />,
    label: "Danh mục",
    url: "/quanlydoanhnghiep/danh-muc",
    section: "danhmuc",
  },
  {
    icon: <RestaurantMenu fontSize="small" />,
    label: "Món ăn",
    url: "/quanlydoanhnghiep/mon-an",
    section: "monan",
  },
  {
    icon: <Category fontSize="small" />,
    label: "Món kèm",
    url: "/quanlydoanhnghiep/mon-kem",
    section: "monkem",
  },
  {
    icon: <People fontSize="small" />,
    label: "Nhân sự",
    url: "/quanlydoanhnghiep/nhan-su",
    section: "nhansu",
  },
  {
    icon: <BarChart fontSize="small" />,
    label: "Thống kê",
    url: "/quanlydoanhnghiep/thong-ke",
    section: "thongke",
  },
];

interface SidebarQLDNProps {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}

const SidebarQLDN: React.FC<SidebarQLDNProps> = ({
  collapsed,
  setCollapsed,
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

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
        {navItems.map((item, idx) => {
          let isActive = false;
          if (item.url === "/quanlydoanhnghiep") {
            isActive =
              location.pathname === "/quanlydoanhnghiep" ||
              location.pathname === "/quanlydoanhnghiep/";
          } else {
            isActive =
              location.pathname === item.url ||
              location.pathname.startsWith(item.url + "/");
          }
          return (
            <Link
              to={item.url}
              key={idx}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition rounded-md mx-2 my-1 ${
                isActive
                  ? "bg-[#DE6604] text-white shadow-lg"
                  : "hover:bg-[#DE6604] hover:text-white hover:translate-x-2"
              }`}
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
};

export default SidebarQLDN;
