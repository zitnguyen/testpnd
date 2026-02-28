import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import orderApi from "@/api/don-hang-api";

interface LuuHopThoaiProps {
  onClose: () => void;
  orderDetail: any; // object chi tiết đơn hàng
}

const LuuHopThoai = ({ onClose, orderDetail }: LuuHopThoaiProps) => {
  // State loading khi lưu hóa đơn
  const [loading, setLoading] = useState(false);

  // Thêm tính năng: Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(); // Nếu bấm ESC thì đóng modal
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Hàm xử lý lưu hóa đơn tạm thời
  const handleSave = async () => {
    setLoading(true);
    try {
      await orderApi.luuHoaDonTam(orderDetail);
      toast.success("Lưu hóa đơn thành công!");
      onClose();
    } catch (err) {
      toast.error("Lưu hóa đơn thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-gradient-to-br from-white via-gray-50 to-orange-50 rounded-xl shadow-2xl border border-orange-200 p-8 w-[400px] max-w-full"
      >
        {/* Header logo và tên nhà hàng */}
        <div className="flex items-center gap-3 mb-4">
          <img
            src="/logo.jpg"
            alt="logo"
            className="h-10 w-10 rounded-full border border-orange-400 shadow"
          />
          <div>
            <span className="font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm">
              Restaurant Luxury
            </span>
            <div className="text-xs text-gray-500 italic">
              Fine Dining &amp; Experience
            </div>
          </div>
        </div>
        {/* Tiêu đề modal */}
        <h2 className="text-center text-2xl font-bold text-[#DE6604] mb-2 tracking-wider drop-shadow">
          Lưu hóa đơn
        </h2>
        {/* Thông báo xác nhận lưu hóa đơn */}
        <div className="text-center text-gray-700 mb-6">
          Bạn có chắc muốn lưu hóa đơn này tạm thời?
        </div>
        {/* Buttons xác nhận và hủy */}
        <div className="flex justify-end mt-4 gap-2">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded font-semibold shadow transition"
            disabled={loading}
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow transition"
            disabled={loading}
          >
            {loading ? "Đang lưu..." : "Lưu hóa đơn"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LuuHopThoai;
