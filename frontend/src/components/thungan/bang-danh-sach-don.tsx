import React, { useState, useEffect } from "react";
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { base_url_img } from "../../config/axios";

export interface OrderItem {
  id: string | number;
  ten_mon_an: string;
  url_hinh?: string;
  so_luong: number;
  gia: number;
}

interface BangDanhSachDonProps {
  items: OrderItem[];
  tableName?: string;
  time?: string;
  onClose?: () => void;
  loading?: boolean;
  onRemoveItem: (itemId: string | number) => void;
  onUpdateQuantity: (itemId: string | number, newQuantity: number) => void;
}

const resolveImage = (url?: string) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${base_url_img}${url}`;
};

// ✨ COMPONENT CON: Đã thêm type="button" và ép kiểu Number() để chắc chắn tính toán đúng
const OrderRow = ({ item, onUpdateQuantity, onRemoveItem }: { item: OrderItem, onUpdateQuantity: any, onRemoveItem: any }) => {
  const [localQuantity, setLocalQuantity] = useState(item.so_luong.toString());

  // Đồng bộ khi dữ liệu bên ngoài thay đổi
  useEffect(() => {
    setLocalQuantity(item.so_luong.toString());
  }, [item.so_luong]);

  const handleBlur = () => {
    let val = parseInt(localQuantity);
    if (isNaN(val) || val < 1) val = 1;
    
    setLocalQuantity(val.toString());
    if (val !== Number(item.so_luong)) {
      onUpdateQuantity(item.id, val);
    }
  };

  return (
    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border shadow-sm">
      {/* Ảnh món */}
      <div className="w-16 h-16 rounded-md overflow-hidden border border-gray-200 flex-shrink-0">
        {item.url_hinh ? (
          <img
            src={resolveImage(item.url_hinh)}
            alt={item.ten_mon_an}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">🍽️</div>
        )}
      </div>

      {/* Thông tin & Nút bấm */}
      <div className="flex-1 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start">
          <span className="font-medium text-sm text-gray-800 line-clamp-2">
            {item.ten_mon_an}
          </span>
          {/* Nút Xóa */}
          <button 
            type="button" // 👈 Thêm dòng này
            onClick={() => onRemoveItem(item.id)} 
            className="text-gray-400 hover:text-red-500 p-1"
          >
            <CloseIcon fontSize="small" />
          </button>
        </div>

        <div className="flex items-center justify-between mt-2">
          {/* Bộ điều khiển số lượng */}
          <div className="flex items-center border border-gray-300 rounded bg-gray-50">
            {/* Nút Trừ */}
            <button
              type="button" // 👈 Thêm dòng này
              onClick={() => {
                const newVal = Number(item.so_luong) - 1; // 👈 Ép kiểu Number
                if (newVal >= 1) onUpdateQuantity(item.id, newVal);
              }}
              disabled={Number(item.so_luong) <= 1}
              className="px-2 py-1 hover:bg-gray-200 text-gray-600 disabled:opacity-30 border-r border-gray-300 cursor-pointer"
            >
              <RemoveIcon style={{ fontSize: 14 }} />
            </button>

            {/* Ô nhập số */}
            <input
              type="text" 
              value={localQuantity}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) setLocalQuantity(val);
              }}
              onBlur={handleBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    handleBlur();
                    (e.target as HTMLInputElement).blur();
                }
              }}
              className="w-10 text-center font-bold text-gray-800 bg-transparent outline-none text-sm"
            />

            {/* Nút Cộng */}
            <button
              type="button" // 👈 Thêm dòng này
              onClick={() => {
                const newVal = Number(item.so_luong) + 1; // 👈 Ép kiểu Number
                onUpdateQuantity(item.id, newVal);
              }}
              className="px-2 py-1 hover:bg-gray-200 text-gray-600 border-l border-gray-300 cursor-pointer"
            >
              <AddIcon style={{ fontSize: 14 }} />
            </button>
          </div>

          <span className="font-bold text-[#DE6604] text-sm">
            {Number(item.gia).toLocaleString("vi-VN")}₫
          </span>
        </div>
      </div>
    </div>
  );
};

// ✨ COMPONENT CHÍNH
const BangDanhSachDon = ({
  items,
  tableName = "Bàn 1",
  time = "---",
  onClose,
  loading = false,
  onRemoveItem,
  onUpdateQuantity,
}: BangDanhSachDonProps) => {
  return (
    <div className="relative flex flex-col bg-white rounded-2xl shadow-lg p-4 h-full border overflow-hidden w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-[#DE6604] rounded-full p-2 text-white">
            <TableRestaurantIcon />
          </div>
          <div>
            <div className="font-bold text-lg text-gray-800">{tableName}</div>
            <div className="text-xs text-gray-500">{time}</div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <CloseIcon />
          </button>
        )}
      </div>

      {/* Danh sách món (Có scroll) */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3">
        {loading ? (
          <div className="text-center py-10 text-gray-500">Đang tải...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-10 text-gray-500">Chưa có món nào</div>
        ) : (
          items.map((item) => (
            <OrderRow
              key={item.id} // Quan trọng để React phân biệt các dòng
              item={item}
              onUpdateQuantity={onUpdateQuantity}
              onRemoveItem={onRemoveItem}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default BangDanhSachDon;