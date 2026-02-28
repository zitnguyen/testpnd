import SearchIcon from "@mui/icons-material/Search";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "../chung/danh-sach-tha-xuong";
import React, { useRef, useState } from "react";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import axiosInstance from "../../config/axios";

// Ẩn icon thông báo/cài đặt/trợ giúp tạm thời
const SHOW_HEADER_ICONS = false;

const roleLabelById: Record<number, string> = {
  // 1: "Nhân viên",
  // 2: "Quản trị",
  // 3: "Thu ngân",
  // 4: "Quản lý doanh nghiệp",

  1: "Quản lý",
  2: "Nhân viên phục vụ",
  3: "Thu ngân",
  4: "Đầu bếp",
  5: "Phụ bếp",
  6: "Doanh nghiệp",
};

export default function TieuDeQuanTri() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { searchQuery, setSearchQuery, currentSection } = useSearch();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [debouncedQuery] = useDebounce(searchQuery, 400);

  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const dangXuat = async () => {
    try {
      await logout();
      toast.success("Đăng xuất thành công!");
      navigate("/login");
    } catch (err) {
      console.error("Đăng xuất thất bại:", err);
      toast.error("Đăng xuất thất bại!");
    }
  };

  const openChangePassword = () => {
    setMenuOpen(false);
    setChangePwdOpen(true);
  };

  const resetChangePwdForm = () => {
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
    setSubmitting(false);
  };

  const handleSubmitChangePassword = async () => {
    if (!currentPwd || !newPwd || !confirmPwd) {
      toast.error("Vui lòng nhập đầy đủ thông tin");
      return;
    }
    if (newPwd.length < 6) {
      toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error("Xác nhận mật khẩu không trùng khớp");
      return;
    }
    try {
      setSubmitting(true);
      const res = await axiosInstance.post("/post-doi-mat-khau", {
        current_password: currentPwd,
        new_password: newPwd,
        new_password_confirmation: confirmPwd,
      });
      toast.success(res?.data?.message || "Đổi mật khẩu thành công");
      setChangePwdOpen(false);
      resetChangePwdForm();
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Đổi mật khẩu thất bại";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const sectionToPlaceholder: Record<string, string> = {
    danhmuc: "Tìm danh mục...",
    donhang: "Tìm đơn hàng...",
    menu: "Tìm món ăn...",
    banan: "Tìm bàn ăn...",
    staff: "Tìm nhân viên...",
    thongke: "Tìm kiếm...",
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchIconClick = () => {
    setSearchQuery(searchQuery.trim());
  };

  return (
    <header className="flex items-center px-6 bg-[#DE6604] h-20 shadow">
      {/* SEARCH to, chữ to hơn */}
      <div className="flex-1 flex items-center min-w-0">
        <div className="flex items-center bg-white rounded-full px-4 py-2.5 shadow w-full max-w-lg min-w-0">
          <SearchIcon
            className="text-gray-500 cursor-pointer"
            fontSize="medium"
            onClick={handleSearchIconClick}
            aria-label="Tìm kiếm"
          />
          <input
            type="text"
            placeholder={sectionToPlaceholder[currentSection] || "Tìm kiếm..."}
            className="outline-none ml-3 text-base leading-6 text-gray-900 flex-1 bg-transparent min-w-0 placeholder:text-gray-400"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {/* PROFILE to hơn, dễ bấm */}
      <div className="flex items-center text-black gap-4 ml-6 flex-shrink-0">
        {/* tạm ẩn các icon khác */}
        {SHOW_HEADER_ICONS && <div />}

        <div className="flex items-center gap-3 relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 rounded-full px-5 py-2 bg-white text-black font-semibold shadow hover:bg-gray-100 transition"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <AccountCircleIcon fontSize="large" />
            <div className="flex flex-col items-start text-left leading-tight">
              <span className="text-base">
                {user?.ho_ten || user?.email || "Người dùng"}
              </span>
              <span className="text-sm font-bold text-[#DE6604]">
                {roleLabelById[(user?.id_vai_tro as number) || 0] ||
                  "Không rõ vai trò"}
              </span>
            </div>
            <ArrowDropDownIcon fontSize="large" />
          </button>

          <AccountMenu
            open={menuOpen}
            anchorRef={menuRef}
            onProfileClick={() => toast.info("Chức năng đang phát triển!")}
            onSettingsClick={() => toast.info("Chức năng đang phát triển!")}
            onChangePasswordClick={openChangePassword}
            onLanguageClick={() => toast.info("Chức năng đang phát triển!")}
            onLogoutClick={() => {
              setMenuOpen(false);
              setConfirmLogoutOpen(true);
            }}
          />
        </div>
      </div>

      {/* Đổi mật khẩu (form chữ & nút size lớn hơn) */}
      <Dialog
        open={changePwdOpen}
        onClose={() => {
          setChangePwdOpen(false);
          resetChangePwdForm();
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontSize: 18, fontWeight: 700 }}>
          Đổi mật khẩu
        </DialogTitle>
        <DialogContent>
          <div className="flex flex-col gap-3 mt-2">
            <TextField
              type="password"
              label="Mật khẩu hiện tại"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              fullWidth
              size="medium"
            />
            <TextField
              type="password"
              label="Mật khẩu mới"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              fullWidth
              size="medium"
            />
            <TextField
              type="password"
              label="Xác nhận mật khẩu mới"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              fullWidth
              size="medium"
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            size="large"
            onClick={() => {
              setChangePwdOpen(false);
              resetChangePwdForm();
            }}
          >
            Hủy
          </Button>
          <Button
            size="large"
            variant="contained"
            onClick={handleSubmitChangePassword}
            disabled={submitting}
            sx={{ fontWeight: 700 }}
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      {/* Xác nhận đăng xuất (nút & chữ lớn) */}
      <Dialog
        open={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ style: { borderRadius: 16, padding: "8px" } }}
      >
        <DialogTitle sx={{ textAlign: "center", paddingBottom: 0 }}>
          <div className="flex flex-col items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-14 h-14 text-[#DE6604]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-xl font-bold text-gray-800">
              Xác nhận đăng xuất
            </span>
          </div>
        </DialogTitle>

        <DialogContent
          sx={{ textAlign: "center", color: "#555", fontSize: "1.05rem" }}
        >
          Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?
        </DialogContent>

        <DialogActions
          sx={{ justifyContent: "center", gap: 2, paddingBottom: 2 }}
        >
          <Button
            size="large"
            onClick={() => setConfirmLogoutOpen(false)}
            variant="outlined"
            sx={{
              borderColor: "#DE6604",
              color: "#DE6604",
              borderRadius: "24px",
              px: 3.5,
              "&:hover": {
                borderColor: "#DE6604",
                backgroundColor: "rgba(222,102,4,0.08)",
              },
            }}
          >
            Hủy
          </Button>
          <Button
            size="large"
            variant="contained"
            sx={{
              backgroundColor: "#DE6604",
              borderRadius: "24px",
              px: 3.5,
              fontWeight: 700,
              "&:hover": { backgroundColor: "#c85503" },
            }}
            onClick={() => {
              setConfirmLogoutOpen(false);
              dangXuat();
            }}
          >
            Đăng xuất
          </Button>
        </DialogActions>
      </Dialog>
    </header>
  );
}
