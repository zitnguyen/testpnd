import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import banApi from "@/api/ban-api";

interface ChuyenBanHopThoaiProps {
  onClose: () => void;
  tables: Array<{ id: number; name: string }>;
  onTransferSuccess?: (newTableId: number) => void;
  idBanCu: number; // id bàn cũ
  idDonHang: number; // id đơn hàng
}

const ChuyenBanHopThoai = ({
  onClose,
  tables,
  onTransferSuccess,
  idBanCu,
  idDonHang,
}: ChuyenBanHopThoaiProps) => {
  // State lưu bàn mới được chọn
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  // State loading khi chuyển bàn
  const [loading, setLoading] = useState(false);

  // Thêm tính năng: Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(); // Nếu bấm ESC thì đóng modal
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Hàm xử lý chuyển bàn
  const handleTransfer = async () => {
    if (!selectedTable) return;
    setLoading(true);
    try {
      const res = await banApi.chuyenBan({
        id_ban_cu: idBanCu,
        id_ban_moi: selectedTable!,
        id_don_hang: idDonHang,
      });
      const ok = res.data?.status === "success" || res.data?.error === false;
      if (ok) {
        toast.success("Chuyển bàn thành công!");
        if (onTransferSuccess) onTransferSuccess(selectedTable!);
        onClose();
      } else {
        toast.error("Chuyển bàn thất bại!");
      }
    } catch (err) {
      toast.error("Có lỗi khi chuyển bàn!");
      console.error(err);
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
        className="bg-white rounded-xl shadow-2xl p-8 w-[420px] max-w-full border border-gray-200"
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
          Chuyển bàn
        </h2>
        {/* Thông báo hướng dẫn */}
        <div className="text-center text-gray-600 mb-6">
          Vui lòng chọn bàn mới để chuyển hóa đơn sang.
        </div>
        {/* Danh sách các bàn để chọn, không cho chọn lại bàn cũ */}
        <div className="mb-6">
          <div className="grid grid-cols-3 gap-3">
            {tables.map((table) => (
              <button
                key={table.id}
                onClick={() => setSelectedTable(table.id)}
                className={`py-2 rounded-lg border font-semibold transition-all
                  ${
                    selectedTable === table.id
                      ? "bg-[#DE6604] text-white border-[#DE6604] shadow-lg scale-105"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-orange-50"
                  }
                `}
                disabled={loading || table.id === idBanCu} // Không cho chọn lại bàn cũ
              >
                {table.name}
              </button>
            ))}
          </div>
        </div>
        {/* Buttons xác nhận và hủy */}
        <div className="flex justify-end gap-3 mt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition"
            disabled={loading}
          >
            Hủy
          </button>
          <button
            disabled={selectedTable === null || loading}
            onClick={handleTransfer}
            className={`px-5 py-2 rounded font-semibold shadow transition
              ${
                selectedTable === null || loading
                  ? "bg-gray-300 text-white cursor-not-allowed"
                  : "bg-[#DE6604] hover:bg-[#c45500] text-white"
              }
            `}
          >
            {loading ? "Đang chuyển..." : "Xác nhận"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChuyenBanHopThoai;
