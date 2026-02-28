import * as React from "react";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import RoomIcon from "@mui/icons-material/Room";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "../../chung/danh-sach-tha-xuong";
import CaiDatHopThoai from "./cai-dat-hop-thoai";
import CuaSoDoiMatKhau from "../../chung/cua-so-doi-mat-khau";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../../contexts/AuthProvider";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

interface TieuDeThanhToanProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  menuRef: React.RefObject<HTMLDivElement | null>;
  onOpenChangePass: () => void;
}

const TieuDeThanhToan: React.FC<TieuDeThanhToanProps> = ({
  searchTerm,
  setSearchTerm,
  menuOpen,
  setMenuOpen,
  menuRef,
}: TieuDeThanhToanProps) => {
  const [openCaiDatHopThoai, setOpenCaiDatHopThoai] = React.useState(false);
  const [openCuaSoDoiMatKhau, setOpenCuaSoDoiMatKhau] = React.useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [confirmLogoutOpen, setConfirmLogoutOpen] = React.useState(false);

  const dangXuat = async () => {
    try {
      await logout();
      toast.success("Đăng xuất thành công!");
      navigate("/login");
    } catch (err: any) {
      console.log("Logout error:", err);
      toast.error("Đăng xuất thất bại!");
    }
  };

  const doiMatKhau = async (
    oldPass: string,
    newPass: string,
    onSuccess: () => void
  ) => {
    try {
      toast.success("Đổi mật khẩu thành công!");
      onSuccess();
    } catch (err) {
      toast.error("Có lỗi khi đổi mật khẩu!");
    }
  };

  const handleSettingsClick = () => {
    setOpenCaiDatHopThoai(true);
    setMenuOpen(false);
  };

  return (
    <div className="flex items-center justify-between bg-[#DE6604] px-8 py-4 h-16 shadow-md relative">
      {/* Search */}
      <div className="flex items-center bg-white rounded-full px-4 py-2 w-80 shadow-sm border border-gray-200">
        <SearchIcon className="text-gray-400 mr-2" />
        <input
          className="bg-transparent outline-none text-base flex-1"
          placeholder="Tìm hàng hóa"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-1 text-white font-medium text-base absolute left-1/2 transform -translate-x-1/2">
        <RoomIcon fontSize="small" />
        Xin chào {user?.ho_ten || "ông Bea"}
      </div>
      <div className="flex items-center gap-4 relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-1 rounded-full px-5 py-2 bg-white text-[#DE6604] font-semibold shadow hover:bg-orange-100 transition"
        >
          <AccountCircleIcon /> {user?.ho_ten || "Mr.Bea"}
          <ArrowDropDownIcon />
        </button>

        <AccountMenu
          open={menuOpen}
          anchorRef={menuRef}
          onProfileClick={() => {
            /* Xử lý khi click Thông tin cá nhân */
            toast.info("Chức năng đang phát triển!");
          }}
          onSettingsClick={handleSettingsClick}
          onChangePasswordClick={() => {
            setOpenCuaSoDoiMatKhau(true);
            setMenuOpen(false);
          }}
          onLanguageClick={() => {
            toast.info("Chức năng đang phát triển!");
          }}
          onLogoutClick={() => {
            setMenuOpen(false);
            setConfirmLogoutOpen(true); // ⬅ mở modal xác nhận
          }}
        />
      </div>

      {/* Render modal cài đặt hệ thống nếu cần */}
      {openCaiDatHopThoai && (
        <CaiDatHopThoai onClose={() => setOpenCaiDatHopThoai(false)} />
      )}

      {openCuaSoDoiMatKhau && (
        <CuaSoDoiMatKhau
          open={openCuaSoDoiMatKhau} // ✅ dùng đúng state
          onClose={() => setOpenCuaSoDoiMatKhau(false)}
          onSubmit={doiMatKhau}
        />
      )}

      {/* Dialog xác nhận đăng xuất */}
      <Dialog
        open={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          style: {
            borderRadius: 16,
            padding: "8px",
          },
        }}
      >
        <DialogTitle sx={{ textAlign: "center", paddingBottom: 0 }}>
          <div className="flex flex-col items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-12 h-12 text-[#DE6604]"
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
            <span className="text-lg font-bold text-gray-800">
              Xác nhận đăng xuất
            </span>
          </div>
        </DialogTitle>

        <DialogContent
          sx={{ textAlign: "center", color: "#555", fontSize: "0.95rem" }}
        >
          Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?
        </DialogContent>

        <DialogActions
          sx={{ justifyContent: "center", gap: 2, paddingBottom: 2 }}
        >
          <Button
            onClick={() => setConfirmLogoutOpen(false)}
            variant="outlined"
            sx={{
              borderColor: "#DE6604",
              color: "#DE6604",
              borderRadius: "20px",
              px: 3,
              "&:hover": {
                borderColor: "#DE6604",
                backgroundColor: "rgba(222,102,4,0.08)",
              },
            }}
          >
            Hủy
          </Button>
          <Button
            variant="contained"
            sx={{
              backgroundColor: "#DE6604",
              borderRadius: "20px",
              px: 3,
              "&:hover": {
                backgroundColor: "#c85503",
              },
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
    </div>
  );
};

export default TieuDeThanhToan;
