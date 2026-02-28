import { motion } from "framer-motion";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../../contexts/AuthProvider";

interface InHopThoaiProps {
  onClose: () => void;
  tableName: string;
  orderDetail: any; // object chi tiết đơn hàng từ API
}

const InHopThoai: React.FC<InHopThoaiProps> = ({
  onClose,
  tableName,
  orderDetail,
}) => {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const cashierName =
    user?.ho_ten || (user as any)?.ten || (user as any)?.name || "-";
  const orderStaffName =
    orderDetail?.nhan_vien?.ho_ten ||
    orderDetail?.nhan_vien ||
    orderDetail?.nguoi_tao ||
    orderDetail?.created_by_name ||
    orderDetail?.ten_nhan_vien ||
    null;

  // Thêm tính năng: Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(); // Nếu bấm ESC thì đóng modal
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Kiểm tra nếu không có dữ liệu đơn hàng thì hiển thị thông báo
  if (!orderDetail) {
    return (
      <motion.div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <motion.div className="bg-white p-8 rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200">
          <div className="text-center text-gray-500">
            Không có dữ liệu đơn hàng.
          </div>
          <div className="mt-6 flex justify-end">
            {/* Nút đóng modal */}
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow"
            >
              Đóng
            </button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Lấy danh sách món ăn từ orderDetail
  const items =
    orderDetail.chi_tiet_don_hang ||
    orderDetail.chi_tiet_mons ||
    orderDetail.items ||
    [];
  // Tính toán tạm tính, phí phục vụ, VAT, tổng cộng
  const tamTinh = items.reduce(
    (sum: number, item: any) => sum + parseFloat(item.gia) * item.so_luong,
    0
  );
  const service = Math.round(tamTinh * 0.05);
  const vat = Math.round(tamTinh * 0.1);
  const tongCong = tamTinh + service + vat;

  // State để lưu thời gian thực
  const [currentTime, setCurrentTime] = useState(new Date());

  // Cập nhật thời gian thực mỗi giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const displayTime = currentTime.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });

  // Hàm định dạng tiền tệ
  const formatCurrency = (val: number) => val.toLocaleString("vi-VN") + " ₫";

  // Hàm xử lý in hóa đơn
  const handlePrint = () => {
    if (!invoiceRef.current) return;
    const printContents = invoiceRef.current.innerHTML;
    const printWindow = window.open("", "", "width=600,height=800");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Hóa đơn thanh toán</title>
            <style>
              body {
                font-family: 'Segoe UI', 'Roboto', 'Arial', sans-serif;
                padding: 0;
                margin: 0;
                font-size: 14px;
                color: #222;
                background: #f7f7f7;
              }
              .receipt-container {
                width: 360px;
                margin: 32px auto;
                background: #fff;
                border: 1.5px solid #DE6604;
                padding: 28px 24px 32px 24px;
                box-shadow: 0 4px 24px rgba(0,0,0,0.10);
                border-radius: 14px;
              }
              .logo-img {
                height: 44px;
                width: 44px;
                object-fit: cover;
                border-radius: 10px;
                border: 2px solid #DE6604;
                margin-right: 12px;
                display: inline-block;
                vertical-align: middle;
                background: #fff;
              }
              .header-title {
                text-align: center;
                font-size: 18px;
                font-weight: bold;
                letter-spacing: 1.5px;
                margin-bottom: 6px;
                text-transform: uppercase;
                color: #DE6604;
              }
              .receipt-divider {
                border-top: 1.5px dashed #DE6604;
                margin: 14px 0 14px 0;
              }
              .info {
                font-size: 13px;
                margin-bottom: 12px;
                line-height: 1.6;
                color: #444;
              }
              .info div {
                margin-bottom: 2px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
                margin-bottom: 14px;
                background: #faf9f7;
                border-radius: 6px;
                overflow: hidden;
              }
              th, td {
                border-bottom: 1px solid #ececec;
                padding: 7px 4px;
                font-size: 13px;
              }
              th {
                background: #fff7f0;
                text-align: center;
                font-weight: 600;
                border-bottom: 2px solid #DE6604;
                font-size: 13px;
                padding-top: 7px;
                padding-bottom: 7px;
                color: #DE6604;
              }
              td {
                vertical-align: middle;
                text-align: center;
                color: #222;
              }
              td.text-left {
                text-align: left;
              }
              td.text-right {
                text-align: right;
              }
              .totals {
                margin-top: 10px;
                font-size: 13px;
              }
              .totals-row {
                display: flex;
                justify-content: space-between;
                margin: 2px 0;
                padding: 0 2px;
              }
              .totals-row.total {
                font-weight: bold;
                font-size: 15px;
                border-top: 2px solid #DE6604;
                padding-top: 6px;
                margin-top: 8px;
                color: #DE6604;
              }
              .footer {
                text-align: center;
                margin-top: 24px;
                font-style: italic;
                font-size: 12px;
                color: #888;
                letter-spacing: 0.5px;
              }
              @media print {
                body {
                  background: #fff !important;
                }
                .receipt-container {
                  box-shadow: none !important;
                  border-radius: 0 !important;
                  margin: 0 !important;
                  width: 100% !important;
                  padding: 0 0 0 0 !important;
                  border: none !important;
                }
              }
            </style>
          </head>
          <body>
            ${printContents}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
      // Tự động đóng cửa sổ in sau khi in xong
      printWindow.onafterprint = () => printWindow.close();
    }
  };

  return (
    <motion.div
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
        className="bg-white rounded-xl shadow-2xl p-8 w-[700px] max-w-full border border-gray-200"
      >
        {/* Nội dung in hóa đơn */}
        <div
          ref={invoiceRef}
          className="text-sm bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg shadow-inner px-8 py-6"
        >
          {/* Header logo, tên nhà hàng, thông tin bàn, nhân viên, thời gian */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <img
                src="/logo.jpg"
                alt="logo"
                className="logo-img h-10 w-10 rounded-full border border-orange-400 shadow"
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
            <div className="text-xs text-right text-gray-500">
              <div>
                <span className="font-semibold text-gray-700">Số bàn:</span>{" "}
                <span className="text-[#DE6604] font-bold">{tableName}</span>
              </div>
              {orderStaffName && (
                <div>
                  <span className="font-semibold text-gray-700">NV order:</span>{" "}
                  <span className="font-medium">{orderStaffName}</span>
                </div>
              )}
              <div>
                <span className="font-semibold text-gray-700">Thu ngân:</span>{" "}
                <span className="font-medium">{cashierName}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Thời gian:</span>{" "}
                <span>{displayTime}</span>
              </div>
            </div>
          </div>
          {/* Tiêu đề hóa đơn */}
          <h2 className="text-center text-xl font-extrabold text-[#DE6604] mb-2 tracking-wider drop-shadow">
            HÓA ĐƠN THANH TOÁN
          </h2>
          {/* Bảng danh sách món ăn */}
          <table className="w-full border border-gray-200 rounded-lg overflow-hidden shadow-sm mb-4">
            <thead>
              <tr className="bg-[#DE6604]/90 text-white">
                <th className="py-2 px-2 text-center font-semibold">#</th>
                <th className="py-2 px-2 text-left font-semibold">Tên món</th>
                <th className="py-2 px-2 text-center font-semibold">SL</th>
                <th className="py-2 px-2 text-right font-semibold">Đơn giá</th>
                <th className="py-2 px-2 text-right font-semibold">
                  Thành tiền
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Render từng món ăn */}
              {items.map((item: any, idx: number) => (
                <tr
                  key={idx}
                  className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="text-center py-1 px-2">{idx + 1}</td>
                  <td className="py-1 px-2">
                    {item.ten_mon_an || item.ten_mon || item.name}
                  </td>
                  <td className="text-center py-1 px-2">
                    {item.so_luong || item.qty}
                  </td>
                  <td className="text-right py-1 px-2">
                    {formatCurrency(item.gia || item.price)}
                  </td>
                  <td className="text-right py-1 px-2">
                    {formatCurrency(
                      (item.gia || item.price) * (item.so_luong || item.qty)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Tổng kết: tạm tính, phí, VAT, tổng cộng */}
          <div className="totals mt-4 space-y-1">
            <div className="flex justify-between text-gray-700">
              <span>Tạm tính:</span>
              <span className="font-semibold">{formatCurrency(tamTinh)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Phí phục vụ (5%):</span>
              <span className="font-semibold">{formatCurrency(service)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>VAT (10%):</span>
              <span className="font-semibold">{formatCurrency(vat)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 mt-2 text-base font-bold text-[#DE6604]">
              <span>Tổng cộng:</span>
              <span>{formatCurrency(tongCong)}</span>
            </div>
          </div>
          {/* Footer cảm ơn */}
          <div className="footer text-center mt-8 text-gray-500 italic text-sm tracking-wide">
            <span className="block mb-1">Cảm ơn quý khách! Hẹn gặp lại!</span>
            <span className="text-xs text-gray-400">
              Hotline: 0123 456 789 &nbsp;|&nbsp; Địa chỉ: 123 Đường ABC, Quận
              1, TP.HCM
            </span>
          </div>
        </div>
        {/* Buttons: Quay lại và In hóa đơn */}
        <div className="flex justify-end mt-6 gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium shadow hover:bg-gray-100 transition"
          >
            Quay lại
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow transition"
          >
            In hóa đơn
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InHopThoai;
