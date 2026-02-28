import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (oldPass: string, newPass: string, onSuccess: () => void) => void;
}

const CuaSoDoiMatKhau = ({ open, onClose, onSubmit }: Props) => {
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, onClose]);

  const handleSubmit = () => {
    if (!oldPass || !newPass || !confirmPass) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (newPass !== confirmPass) {
      setError("Mật khẩu mới không khớp.");
      return;
    }
    setError("");
    onSubmit(oldPass, newPass, () => {
      setSuccess(true);
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        >
          <motion.div
            ref={modalRef}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative"
          >
            <button
              onClick={onClose}
              className="absolute top-2 right-2 text-gray-500 hover:text-red-500"
            >
              <CloseIcon />
            </button>

            <h2 className="text-lg font-semibold mb-4 text-center">
              Đổi mật khẩu
            </h2>

            <div className="flex flex-col gap-3">
              <input
                type="password"
                placeholder="Mật khẩu hiện tại"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                className="border rounded px-3 py-2 outline-none focus:ring w-full"
              />
              <input
                type="password"
                placeholder="Mật khẩu mới"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="border rounded px-3 py-2 outline-none focus:ring w-full"
              />
              <input
                type="password"
                placeholder="Xác nhận mật khẩu mới"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="border rounded px-3 py-2 outline-none focus:ring w-full"
              />

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              {success && (
                <p className="text-green-500 text-sm text-center">
                  Đổi mật khẩu thành công!
                </p>
              )}

              <button
                onClick={handleSubmit}
                className="mt-2 bg-[#DE6604] text-white py-2 rounded hover:bg-orange-600 transition"
              >
                Xác nhận
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CuaSoDoiMatKhau;
