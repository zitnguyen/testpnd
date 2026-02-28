import React, { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { layMonThemOptions } from "../../api/mon-an-api";
import { useEffect } from "react";
interface MonAn {
  id_mon_an: number;
  ten_mon_an: string;
  mo_ta?: string;
  gia: string;
  url_hinh?: string;
  ten_danh_muc?: string;
}

interface ModalProps {
  monAn: MonAn | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    monAn: MonAn,
    quantity: number,
    extras: string[],
    aranaText: string
  ) => void;
}
type ExtraOption = { ten: string; gia: number };

const ThemMon: React.FC<ModalProps> = ({
  monAn,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [extraOptions, setExtraOptions] = useState<ExtraOption[]>([]);
  useEffect(() => {
    if (!isOpen) return;
    layMonThemOptions(1, 200)
      .then((res) => {
        const items = res?.data?.data ?? []; // mảng món BE trả về
        const mapped: ExtraOption[] = items.map((it: any) => ({
          ten: it.ten_mon_an,
          gia: Number(it.gia) || 0,
        }));
        setExtraOptions(mapped);
      })
      .catch(() => setExtraOptions([]));
  }, [isOpen]);
  const [quantity, setQuantity] = useState(1);
  const [extras, setExtras] = useState<string[]>([]);
  const [aranaText, setAranaText] = useState("");
  const [showToast, setShowToast] = useState(false);

  if (!isOpen || !monAn) return null;

  const imageUrl = monAn.url_hinh
    ? monAn.url_hinh.startsWith("http")
      ? monAn.url_hinh
      : `http://localhost:8000${monAn.url_hinh}`
    : "/no-image.png";

  const handleExtraChange = (extra: string) => {
    setExtras((prev) =>
      prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]
    );
  };

  const tongGiaMonThem = extras.reduce((sum, extra) => {
    const found = extraOptions.find((e) => e.ten === extra);
    return sum + (found?.gia || 0);
  }, 0);

  const tongGia = (Number(monAn.gia) + tongGiaMonThem) * quantity;

  const handleConfirm = () => {
    onConfirm(monAn, quantity, extras, aranaText);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      onClose();
      // Reset lại sau khi đóng
      setQuantity(1);
      setExtras([]);
      setAranaText("");
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-opacity-30 backdrop-blur-sm flex items-center justify-center px-2">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl relative p-4 animate-fade-in overflow-y-auto max-h-[90vh]">
        {/* Nút đóng */}
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-black"
          onClick={onClose}
        >
          <CloseIcon />
        </button>

        {/* Ảnh món ăn */}
        <img
          src={imageUrl}
          alt={monAn.ten_mon_an}
          onError={(e) => {
            e.currentTarget.src = "/no-image.png";
          }}
          className="w-full h-40 object-cover rounded-lg mb-3"
        />

        {/* Tên và mô tả */}
        <h2 className="text-lg font-bold text-orange-600">
          {monAn.ten_mon_an}
        </h2>
        <p className="text-sm text-gray-600 mt-1">{monAn.mo_ta}</p>

        {/* Giá món */}
        <p className="text-red-500 font-semibold text-base mt-2">
          {Number(monAn.gia).toLocaleString()} VND
        </p>

        {/* Ghi chú */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-orange-600 mb-1">
            Ghi chú
          </h3>
          <textarea
            value={aranaText}
            onChange={(e) => setAranaText(e.target.value)}
            placeholder="Nhập ghi chú cho món này..."
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500"
            rows={2}
          />
        </div>

        {/* Món thêm */}
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-orange-600 mb-1">
            Món thêm
          </h3>
          <div className="flex flex-col gap-1 text-sm text-gray-800">
            {extraOptions.map((item) => (
              <label
                key={item.ten}
                className="flex items-center justify-between"
              >
                <div>
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={extras.includes(item.ten)}
                    onChange={() => handleExtraChange(item.ten)}
                  />
                  {item.ten}
                </div>
                <span className="text-gray-500">
                  {item.gia.toLocaleString()} VND
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Bộ chọn số lượng & xác nhận */}
        <div className="flex flex-col items-end gap-3 mt-4">
          <div className="flex items-center gap-2 pe-3">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-full border border-orange-500 text-orange-500 text-base font-bold hover:bg-orange-100 transition"
            >
              −
            </button>
            <span className="text-base font-semibold text-gray-800">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-full border border-orange-500 text-orange-500 text-base font-bold hover:bg-orange-100 transition"
            >
              +
            </button>
          </div>

          {/* Tổng tiền */}
          <div className="text-right pr-3 text-sm text-gray-700">
            Tổng cộng:{" "}
            <span className="text-orange-600 font-semibold">
              {tongGia.toLocaleString()} VND
            </span>
          </div>

          {/* Nút xác nhận */}
          <button
            onClick={handleConfirm}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium py-3 px-8 rounded-full transition shadow-md"
          >
            Xác nhận
          </button>
        </div>
      </div>

      {/* Toast thông báo */}
      <Snackbar
        open={showToast}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        autoHideDuration={2000}
        onClose={() => setShowToast(false)}
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#e0f7f1", // xanh mint nhạt
            color: "#1b5e20", // xanh lá đậm
            fontWeight: 500,
            px: 2,
            py: 1,
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center",
            gap: 1,
            fontSize: "0.875rem",
          },
        }}
      >
        <Alert
          severity="success"
          icon={<CheckCircleIcon fontSize="small" />}
          sx={{
            backgroundColor: "transparent",
            color: "#1b5e20",
            fontWeight: "bold",
            width: "100%",
            boxShadow: "none",
          }}
        >
          Đã thêm <strong>{monAn.ten_mon_an}</strong> vào giỏ hàng!
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ThemMon;
