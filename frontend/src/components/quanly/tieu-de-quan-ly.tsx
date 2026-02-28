
import SearchIcon from "@mui/icons-material/Search";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "@/components/chung/danh-sach-tha-xuong";
import React, { useRef, useState } from "react";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthProvider";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SettingsIcon from "@mui/icons-material/Settings";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

const headerIcons: React.ElementType[] = [
  NotificationsNoneIcon,
  SettingsIcon,
  HelpOutlineIcon,
];

export default function TieuDeQuanLy() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const dangXuat = async () => {
    try {
      await logout();
      toast.success("Đăng xuất thành công!");
      navigate("/login");
    } catch (err) {
      toast.error("Đăng xuất thất bại!");
    }
  };

  return (
    <header className="flex items-center px-6 bg-[#DE6604] h-16 shadow">
      {/* Logo trái */}
      <div className="text-sm opacity-80 font-semibold select-none flex-1">
        
      </div>
      {/* Icon & profile */}
      <div className="flex items-center text-black gap-3 ml-6 flex-shrink-0">
        {headerIcons.map((Icon, idx) => (
          <div
            key={idx}
            className="p-2 rounded-full cursor-pointer text-black hover:bg-white hover:text-[#DE6604] hover:-translate-y-1 hover:shadow-lg transition-transform transition-shadow duration-200"
          >
            <Icon fontSize="small" />
          </div>
        ))}
        <div className="flex items-center gap-2 relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-full px-4 py-1 bg-white text-black font-semibold shadow hover:bg-gray-200 hover:text-white transition"
          >
            <AccountCircleIcon />
            <div className="flex flex-col items-start">
              <span>{user?.ho_ten || user?.email || "Người dùng"}</span>
              <span className="text-lg font-bold text-[#DE6604]">
                Quản trị
              </span>
            </div>
            <ArrowDropDownIcon />
          </button>
          <AccountMenu
            open={menuOpen}
            anchorRef={menuRef}
            onProfileClick={() => toast.info("Chức năng đang phát triển!")}
            onSettingsClick={() => toast.info("Chức năng đang phát triển!")}
            onChangePasswordClick={() => toast.info("Chức năng đang phát triển!")}
            onLanguageClick={() => toast.info("Chức năng đang phát triển!")}
            onLogoutClick={() => {
              setMenuOpen(false);
              setConfirmLogoutOpen(true);
            }}
          />
        </div>
      </div>
      {/* đăng xuất */}
    </header>
  );
}
