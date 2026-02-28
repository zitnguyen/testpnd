import React, { useState, useEffect } from "react";
import { motion } from "framer-motion"; // <-- IMPORT FRAMER-MOTION
import { toast } from "react-toastify"; // <-- THÊM TOAST
// import orderApi from "@/api/don-hang-api"; // <-- (Sau này) Import API để hủy đơn

// Định nghĩa các props mà component này sẽ nhận
interface HuyDonModalProps {
  open: boolean; // Trạng thái đóng/mở
  onClose: () => void; // Hàm để đóng modal
  onSubmit: (reason: string) => void; // Hàm để xử lý khi nhấn Xác nhận
  idDonHang?: number; // <-- THÊM PROP NÀY (nếu bạn muốn gọi API hủy đơn)
}

// Danh sách các lý do
const reasons = [
  "Có việc gấp, cần rời đi",
  "Không hài lòng với thái độ phục vụ",
  "Đợi món lâu",
  "Nhân viên thao tác nhầm",
  "Thanh toán lỗi",
  "Bị trùng đơn",
];

const HuyDonModal = ({ open, onClose, onSubmit, idDonHang }: HuyDonModalProps) => {
  // State để lưu lý do được chọn
  const [selectedReason, setSelectedReason] = useState(reasons[0]);
  // State để lưu nội dung lý do "Khác"
  const [otherReason, setOtherReason] = useState("");
  // State loading khi đang xử lý hủy đơn
  const [loading, setLoading] = useState(false);

  // Thêm tính năng: Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(); // Nếu bấm ESC thì đóng modal
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Hàm xử lý khi nhấn nút "Xác nhận"
  const handleSubmit = async () => {
    // Nếu chọn "Khác", lý do cuối cùng là nội dung nhập vào, ngược lại là lý do đã chọn
    const finalReason = selectedReason === "Khác" ? otherReason.trim() : selectedReason;

    // Kiểm tra xem có lý do chưa
    if (!finalReason) {
      toast.error("Vui lòng chọn hoặc nhập lý do hủy đơn.");
      return;
    }

    setLoading(true); // Bắt đầu loading
    try {
      // === LOGIC HỦY ĐƠN VỚI API SẼ ĐƯỢC GỌI Ở ĐÂY ===
      // if (idDonHang) {
      //   const res = await orderApi.cancelOrder(idDonHang, finalReason);
      //   if (res.data?.status === "success") {
      //     toast.success("Hủy đơn thành công!");
      //     onSubmit(finalReason); // Gọi hàm onSubmit từ component cha
      //   } else {
      //     toast.error(res.data?.message || "Hủy đơn thất bại!");
      //   }
      // } else {
        // Nếu không có idDonHang hoặc chưa tích hợp API, gọi onSubmit luôn
        onSubmit(finalReason);
      // }
    } catch (error) {
      console.error("Lỗi khi hủy đơn:", error);
      toast.error("Có lỗi xảy ra khi hủy đơn.");
    } finally {
      setLoading(false); // Kết thúc loading
      onClose(); // Đóng modal sau khi xử lý (thành công hay thất bại)
    }
  };

  // Nếu prop 'open' là false, không render gì cả
  if (!open) return null;

  // Xác định xem nút "Xác nhận" có bị disabled hay không
  const isSubmitDisabled = loading || (selectedReason === "Khác" && otherReason.trim() === "");

  return (
    // Lớp nền mờ (Backdrop) với framer-motion
    <motion.div
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gray-700/50 flex items-center justify-center z-50" // Màu xám mờ
    >
      {/* Khung Modal với framer-motion */}
      <motion.div
        onClick={(e) => e.stopPropagation()} // Ngăn chặn sự kiện click lan ra backdrop
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl p-8 w-[420px] max-w-full border border-gray-200"
      >
        {/* Header logo và tên nhà hàng (như modal chuyển bàn) */}
        <div className="flex items-center gap-3 mb-4">
          <img
            src="/logo.jpg" // Đảm bảo có file logo.jpg ở thư mục public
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
        <h2 className="text-center text-2xl font-bold text-[#f5222d] mb-4 tracking-wider drop-shadow">
          Hủy đơn
        </h2>

        {/* Body Modal */}
        <div className="mb-6">
          <label className="font-semibold text-lg text-gray-800">Lý do:</label>
          <div className="flex flex-col gap-3 mt-4">
            {/* Render danh sách lý do */}
            {reasons.map((reason) => (
              <label key={reason} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="cancel_reason"
                  className="form-radio h-5 w-5 text-[#DE6604] focus:ring-[#DE6604]"
                  value={reason}
                  checked={selectedReason === reason}
                  onChange={() => {
                    setSelectedReason(reason);
                    setOtherReason(""); // Xóa nội dung "Khác" khi chọn lý do khác
                  }}
                  disabled={loading}
                />
                <span className="text-base text-gray-700">{reason}</span>
              </label>
            ))}

            {/* Lý do "Khác" */}
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="cancel_reason"
                className="form-radio h-5 w-5 text-[#DE6604] focus:ring-[#DE6604]"
                value="Khác"
                checked={selectedReason === "Khác"}
                onChange={() => setSelectedReason("Khác")}
                disabled={loading}
              />
              <label className="text-base text-gray-700 min-w-10">Khác:</label>
              <input
                type="text"
                className={`border rounded px-3 py-2 flex-1 outline-none focus:border-[#DE6604] focus:ring-1 focus:ring-[#DE6604] ${
                  selectedReason !== "Khác" ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                value={otherReason}
                onChange={(e) => setOtherReason(e.target.value)}
                onClick={() => setSelectedReason("Khác")} // Tự động check radio khi click input
                placeholder="Nhập lý do..."
                disabled={selectedReason !== "Khác" || loading}
              />
            </div>
          </div>
        </div>

        {/* Footer Modal (Buttons) */}
        <div className="flex justify-end gap-3 mt-2">
          <button
            onClick={onClose} // Nhấn nút này sẽ gọi hàm đóng Modal
            className="px-5 py-2 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition"
            disabled={loading}
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit} // Nhấn nút này sẽ gọi hàm xác nhận
            className={`px-5 py-2 rounded font-semibold shadow transition
              ${
                isSubmitDisabled
                  ? "bg-gray-300 text-white cursor-not-allowed" // Disabled style
                  : "bg-[#DE6604] hover:bg-[#c45500] text-white" // Active style
              }
            `}
            disabled={isSubmitDisabled}
          >
            {loading ? "Đang hủy..." : "Xác nhận"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HuyDonModal;