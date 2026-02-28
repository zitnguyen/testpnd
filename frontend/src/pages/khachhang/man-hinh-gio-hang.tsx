/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteIcon from "@mui/icons-material/Delete";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { datDon } from "../../api/don-hang-api";
import { layMonThemOptions } from "../../api/mon-an-api";
import { ls, TTLs } from "@/api/dang-nhap-api";

interface GioHangItem {
  monAn: {
    id_mon_an: number;
    ten_mon_an: string;
    gia: string;
    url_hinh?: string;
  };
  quantity: number;
  extras: string[];
  aranaText: string;
}

const VAT_RATE = 0.1;
const SERVICE_RATE = 0.05;

const toNumber = (val: string | number) =>
  typeof val === "number"
    ? val
    : parseFloat(String(val).replace(/[.,](?=\d{3}\b)/g, ""));

const formatVND = (n: number) => n.toLocaleString("vi-VN") + " VND";

/** Ưu tiên ls.get(); nếu localStorage lưu dạng TTL {v,e} thì trả v */
const getPersistedParam = (key: string): string => {
  const ttlVal = ls.get<any>(key);
  if (ttlVal !== undefined && ttlVal !== null) return String(ttlVal);
  const raw = localStorage.getItem(key);
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "v" in parsed)
      return String(parsed.v);
  } catch {}
  return raw;
};

const ManHinhGioHang = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState<GioHangItem[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [extraPriceMap, setExtraPriceMap] = useState<Record<string, number>>(
    () => ls.get<Record<string, number>>("extraPriceMap") || {}
  );

  /** Strip id_ban/id_cua_hang khỏi URL nếu có (nhưng vẫn lưu storage) */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idCH = params.get("id_cua_hang");
    const idBan = params.get("id_ban") ?? params.get("id_ban_an");
    let changed = false;

    if (idCH) {
      try {
        ls.set("id_cua_hang", Number(idCH), TTLs.id_cua_hang);
      } catch {}
      localStorage.setItem("id_cua_hang", idCH);
      params.delete("id_cua_hang");
      changed = true;
    }
    if (idBan) {
      try {
        ls.set("id_ban", Number(idBan), TTLs.id_ban);
      } catch {}
      localStorage.setItem("id_ban", idBan);
      params.delete("id_ban");
      params.delete("id_ban_an");
      changed = true;
    }
    if (changed) {
      navigate(
        {
          pathname: location.pathname,
          search: params.toString() ? `?${params}` : "",
        },
        { replace: true }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  /** Build query sạch (loại id_ban/id_cua_hang) để quay lại menu */
  const buildSafeSearch = () => {
    const params = new URLSearchParams(location.search);
    params.delete("id_ban");
    params.delete("id_ban_an");
    params.delete("id_cua_hang");
    const s = params.toString();
    return s ? `?${s}` : "";
  };

  // Load giỏ
  useEffect(() => {
    const saved = ls.get<GioHangItem[]>("gioHang");
    if (saved) setCartItems(saved);
  }, []);

  // Persist giỏ
  useEffect(() => {
    ls.set("gioHang", cartItems, TTLs.gioHang);
  }, [cartItems]);

  // Bảng giá món thêm (cache vào ls)
  useEffect(() => {
    layMonThemOptions(1, 200)
      .then((res) => {
        const items = res?.data?.data ?? [];
        const map: Record<string, number> = {};
        items.forEach((it: any) => (map[it.ten_mon_an] = Number(it.gia) || 0));
        setExtraPriceMap(map);
        ls.set("extraPriceMap", map, TTLs.extraPriceMap);
      })
      .catch(() => {});
  }, []);

  const handleQuantityChange = (index: number, delta: number) => {
    setCartItems((prev) => {
      const updated = [...prev];
      updated[index].quantity = Math.max(1, updated[index].quantity + delta);
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
  };

  const tinhGiaExtras = (extras: string[]) =>
    extras.reduce((sum, name) => sum + (extraPriceMap[name] ?? 0), 0);

  const tinhTamTinh = () =>
    cartItems.reduce((total, item) => {
      const giaMon = toNumber(item.monAn.gia);
      const giaExtras = tinhGiaExtras(item.extras);
      return total + (giaMon + giaExtras) * item.quantity;
    }, 0);

  const tinhPhiPhucVu = () => Math.round(tinhTamTinh() * SERVICE_RATE);
  const tinhVAT = () =>
    Math.round((tinhTamTinh() + tinhPhiPhucVu()) * VAT_RATE);
  const tinhTongTien = () => tinhTamTinh() + tinhPhiPhucVu() + tinhVAT();

  const handleDatHang = async () => {
    const idBan = Number(getPersistedParam("id_ban"));
    if (!idBan || isNaN(idBan)) {
      alert("Không xác định được bàn ăn. Vui lòng scan QR lại để chọn bàn.");
      return;
    }
    const idCuaHang = Number(getPersistedParam("id_cua_hang"));
    if (!idCuaHang || isNaN(idCuaHang)) {
      alert("Không xác định được cửa hàng. Vui lòng scan QR đúng cửa hàng.");
      return;
    }

    try {
      const tam_tinh = tinhTamTinh();
      const phi_dich_vu = tinhPhiPhucVu();
      const vat = tinhVAT();
      const tong_tien = tam_tinh + phi_dich_vu + vat;

      const payload = {
        id_ban_an: idBan,
        id_cua_hang: idCuaHang,
        phi_dich_vu,
        vat,
        tong_tien,
        items: cartItems.map((item) => ({
          id_mon_an: item.monAn.id_mon_an,
          so_luong: item.quantity,
          don_gia: parseFloat(item.monAn.gia),
          ghi_chu: item.aranaText,
        })),
      };

      const res = await datDon(payload);

      const donHangMoi = {
        id: res.du_lieu?.id_don_hang ?? Date.now(),
        createdAt: new Date().toLocaleString(),
        items: cartItems,
        tam_tinh,
        phi_dich_vu,
        vat,
        tong_tien,
        id_cua_hang: idCuaHang,
      };

      const donHangCu = ls.get<any[]>("donHang") || [];
      ls.set("donHang", [...donHangCu, donHangMoi], TTLs.donHang);

      setShowSuccess(true);
      ls.remove("gioHang");
      setCartItems([]);

      setTimeout(() => {
        navigate({
          pathname: "/khachhang/don-hang",
          search: buildSafeSearch(),
        });
      }, 1300);
    } catch (err) {
      alert("Đặt hàng thất bại. Vui lòng thử lại!");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white shadow-md">
        <Link to={{ pathname: "/khachhang/mon-an", search: buildSafeSearch() }}>
          <ArrowBackIcon className="text-gray-700 hover:text-orange-600" />
        </Link>
        <h1 className="text-xl font-bold text-orange-600">Giỏ Hàng</h1>
      </div>

      {/* Nội dung */}
      <div className="flex-1 px-4 py-4 overflow-y-auto">
        {cartItems.length === 0 ? (
          <p className="text-center text-gray-500 mt-20">
            🛒 Giỏ hàng đang trống.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {cartItems.map((item, index) => {
              const imageUrl = item.monAn.url_hinh || "/no-image.png";
              const giaExtras = tinhGiaExtras(item.extras);
              const giaTong =
                (parseFloat(item.monAn.gia) + giaExtras) * item.quantity;

              return (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-sm flex gap-3 p-3 relative"
                >
                  <img
                    src={imageUrl}
                    alt={item.monAn.ten_mon_an}
                    className="w-24 h-24 rounded-xl object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/no-image.png";
                    }}
                  />

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-orange-600 font-semibold text-base">
                        {item.monAn.ten_mon_an}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Ghi chú:{" "}
                        <span className="italic">
                          {item.aranaText || "(không)"}
                        </span>
                      </p>
                      {item.extras.length > 0 && (
                        <p className="text-sm text-gray-700">
                          Món thêm: {item.extras.join(", ")} (+
                          {giaExtras.toLocaleString("vi-VN")} VND)
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(index, -1)}
                          className="w-7 h-7 border rounded-full text-orange-500 hover:bg-orange-100"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(index, 1)}
                          className="w-7 h-7 border rounded-full text-orange-500 hover:bg-orange-100"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm font-medium text-gray-800">
                        {giaTong.toLocaleString("vi-VN")} VND
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(index)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                  >
                    <DeleteIcon />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tổng + đặt hàng */}
      {cartItems.length > 0 && (
        <div className="px-4 py-3 bg-white shadow-inner border-t">
          <div className="flex justify-between">
            <span>Tạm tính</span>
            <span>{formatVND(tinhTamTinh())}</span>
          </div>
          <div className="flex justify-between">
            <span>Phí phục vụ (5%)</span>
            <span>{formatVND(tinhPhiPhucVu())}</span>
          </div>
          <div className="flex justify-between">
            <span>VAT (10%)</span>
            <span>{formatVND(tinhVAT())}</span>
          </div>
          <div className="flex justify-between items-center text-base font-semibold text-gray-700">
            <span>Tổng cộng:</span>
            <span className="text-orange-600">
              {tinhTongTien().toLocaleString("vi-VN")} VND
            </span>
          </div>
          <button
            onClick={handleDatHang}
            className="w-full mt-4 bg-green-500 hover:bg-green-600 text-white py-3 rounded-full text-center font-medium"
          >
            Đặt hàng
          </button>
        </div>
      )}

      <Snackbar
        open={showSuccess}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        autoHideDuration={1200}
        onClose={() => setShowSuccess(false)}
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#e0f7f1",
            color: "#1b5e20",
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
          Đơn hàng đã được gửi thành công!
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ManHinhGioHang;
