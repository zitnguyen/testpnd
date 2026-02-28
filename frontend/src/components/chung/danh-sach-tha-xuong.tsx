import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SettingsIcon from "@mui/icons-material/Settings";
import LockIcon from "@mui/icons-material/Lock";
import LanguageIcon from "@mui/icons-material/Language";

interface AccountMenuProps {
  open: boolean;
  anchorRef?: React.RefObject<HTMLDivElement | null>;
  onClose?: () => void;
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
  onChangePasswordClick?: () => void;
  onLanguageClick?: () => void;
  onLogoutClick?: () => void;
}

const MenuButton = ({
  icon: Icon,
  text,
  onClick,
}: {
  icon: React.ElementType;
  text: string;
  onClick?: () => void;
}) => (
  <button
    className="w-full flex items-center gap-2 text-left px-2 py-2 hover:bg-[#DE6604] hover:text-white rounded text-sm text-black"
    onClick={onClick}
  >
    <Icon fontSize="small" /> {text}
  </button>
);

const AccountMenu: React.FC<AccountMenuProps> = ({
  open = false,
  anchorRef,
  onClose,
  onProfileClick,
  onSettingsClick,
  onChangePasswordClick,
  onLanguageClick,
  onLogoutClick,
}: AccountMenuProps) => {
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        anchorRef?.current &&
        !anchorRef.current.contains(event.target as Node)
      ) {
        onClose?.(); // Gọi onClose khi click ra ngoài
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, anchorRef, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="menu"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 top-14 bg-white shadow-lg rounded p-2 w-56 z-50"
        >
          <div ref={anchorRef as any}>
            <MenuButton
              icon={PersonOutlineIcon}
              text="Thông tin cá nhân"
              onClick={onProfileClick}
            />
            <MenuButton
              icon={SettingsIcon}
              text="Cài đặt hệ thống"
              onClick={onSettingsClick}
            />
            <MenuButton
              icon={LockIcon}
              text="Đổi mật khẩu"
              onClick={onChangePasswordClick}
            />
            <MenuButton
              icon={LanguageIcon}
              text="Ngôn ngữ"
              onClick={onLanguageClick}
            />
            <hr className="my-2" />
            <button
              className="w-full text-center bg-[#DE6604] text-white py-1 rounded hover:bg-orange-600 text-sm font-medium"
              onClick={onLogoutClick}
            >
              Đăng xuất
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default React.memo(AccountMenu);
