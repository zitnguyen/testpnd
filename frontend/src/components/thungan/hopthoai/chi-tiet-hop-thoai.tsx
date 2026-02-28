import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthProvider";

interface ChiTietHopThoaiProps {
  onClose: () => void;
  tableName: string;
  orderDetail: any;
}

const ChiTietHopThoai = ({
  onClose,
  tableName,
  orderDetail,
}: ChiTietHopThoaiProps) => {
  console.log("ChiTietHopThoai render:", { orderDetail, tableName });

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

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const displayTime = currentTime.toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!orderDetail) {
    console.log("ChiTietHopThoai: Không có orderDetail");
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

  const items =
    orderDetail.chi_tiet_don_hangs ||
    orderDetail.chi_tiet_don_hang ||
    orderDetail.chiTietDonHangs ||
    orderDetail.chi_tiet_mons ||
    orderDetail.items ||
    [];
  const tamTinh = items.reduce(
    (sum: number, item: any) => sum + parseFloat(item.gia) * item.so_luong,
    0
  );
  const service = Math.round(tamTinh * 0.05);
  const vat = Math.round(tamTinh * 0.1);
  const tongCong = tamTinh + service + vat;

  const formatCurrency = (val: number) => val.toLocaleString("vi-VN") + " ₫";

  const getItemImage = (item: any): string => {
    const src =
      item?.url_hinh ||
      item?.duong_dan_hinh ||
      item?.hinh_anh ||
      item?.image ||
      item?.mon_an?.url_hinh ||
      "";
    if (typeof src === "string" && src.trim().length > 0) return src;
    return "/no-image.png";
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
        className="bg-white p-8 rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200"
      >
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

        <h2 className="text-center text-2xl font-bold text-[#DE6604] mb-2 tracking-wider drop-shadow">
          Chi tiết hóa đơn
        </h2>

        <div className="mb-4 text-sm text-gray-600 flex justify-between">
          <div>
            <div>
              <span className="font-semibold">Số bàn:</span>{" "}
              <span className="text-[#DE6604] font-bold">{tableName}</span>
            </div>
            {orderStaffName && (
              <div>
                <span className="font-semibold">NV order:</span>{" "}
                <span className="font-medium">{orderStaffName}</span>
              </div>
            )}
            <div>
              <span className="font-semibold">Thu ngân:</span>{" "}
              <span className="font-medium">{cashierName}</span>
            </div>
          </div>
          <div>
            <span className="font-semibold">Thời gian:</span>{" "}
            <span>{displayTime}</span>
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden shadow mb-4">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#DE6604]/90 text-white">
              <tr>
                <th className="py-2 px-2 text-center font-semibold">#</th>
                <th className="py-2 px-2 text-center font-semibold">Ảnh</th>
                <th className="py-2 px-2 text-left font-semibold">Tên món</th>
                <th className="py-2 px-2 text-center font-semibold">SL</th>
                <th className="py-2 px-2 text-right font-semibold">Đơn giá</th>
                <th className="py-2 px-2 text-right font-semibold">
                  Thành tiền
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Render từng món ăn trong hóa đơn */}
              {items.map((item: any, idx: number) => (
                <tr
                  key={idx}
                  className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="text-center py-1 px-2">{idx + 1}</td>
                  <td className="py-1 px-2">
                    <img
                      src={getItemImage(item)}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        img.src = "/no-image.png";
                      }}
                      alt={
                        item.ten_mon_an || item.ten_mon || item.name || "Hình"
                      }
                      className="h-10 w-10 object-cover rounded"
                    />
                  </td>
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
        </div>
        {/* Tổng kết: tạm tính, phí, VAT, tổng cộng */}
        <div className="text-sm space-y-1 mb-4">
          <div className="flex justify-between">
            <span>Tạm tính:</span>
            <b>{formatCurrency(tamTinh)}</b>
          </div>
          <div className="flex justify-between">
            <span>Phí phục vụ (5%):</span>
            <b>{formatCurrency(service)}</b>
          </div>
          <div className="flex justify-between">
            <span>Phí VAT(10%):</span>
            <b>{formatCurrency(vat)}</b>
          </div>
          <div className="flex justify-between border-t pt-2 font-bold text-base">
            <span>Tổng thanh toán:</span>
            <span>{formatCurrency(tongCong)}</span>
          </div>
        </div>
        {/* Nút đóng modal */}
        <div className="mt-6 flex justify-end">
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
};

export default ChiTietHopThoai;
