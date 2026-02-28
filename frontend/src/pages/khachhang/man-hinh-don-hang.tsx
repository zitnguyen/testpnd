// Hiển thị từng item đơn hàng, xử lý lấy ảnh bất đồng bộ
import orderApi, { layTrangThaiMon } from "../../api/don-hang-api";
import type { OrderStatusItem } from "@/api/don-hang-api";
type ItemStatus = OrderStatusItem;

interface OrderItemProps {
  item: DonHangItem;
  cancelled: boolean;
  tongItem: number;
  trangThai?: string;
}

const OrderItem: React.FC<OrderItemProps> = ({
  item,
  cancelled,
  tongItem,
  trangThai,
}) => {
  const [imgUrl, setImgUrl] = useState<string>("/no-image.png");
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const url = await getImageUrl(item.monAn.url_hinh);
      if (isMounted) setImgUrl(url);
    })();
    return () => {
      isMounted = false;
    };
  }, [item.monAn.url_hinh]);
  return (
    <div className="border-b pb-3 flex gap-3">
      <img
        src={imgUrl}
        alt={item.monAn.ten_mon_an}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = "/no-image.png";
        }}
        className="w-20 h-20 object-cover rounded-md border"
      />
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <span
            className={`font-semibold ${
              cancelled ? "text-gray-400 line-through" : "text-orange-600"
            }`}
          >
            {item.monAn.ten_mon_an}
          </span>
          <span
            className={`text-sm ${
              cancelled ? "text-gray-400 line-through" : "text-gray-700"
            }`}
          >
            {formatVND(tongItem)}
          </span>
        </div>
        <div className="text-sm text-gray-600 mt-1">
          Số lượng: {item.quantity}
          <br />
          Ghi chú: <em>{item.aranaText || "(không)"}</em>
          <br />
          {item.extras.length > 0 && (
            <>
              Món thêm: {item.extras.join(", ")}
              <br />
            </>
          )}
          {trangThai && (
            <span
              className={`font-medium ${
                cancelled ? "text-red-600" : "text-blue-600"
              }`}
            >
              Trạng thái: {trangThai}
              {cancelled ? " (không tính tiền)" : ""}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { layMonThemOptions } from "../../api/mon-an-api";
import { layDonChuaThanhToan } from "../../api/don-hang-api";
import { layDuongDanHinhHopLe } from "../../api/hinh-anh-api";
import { ls, TTLs } from "@/api/dang-nhap-api";
import { Man } from "@mui/icons-material";

interface DonHangItem {
  monAn: { id: number; ten_mon_an: string; gia: string; url_hinh?: string };
  quantity: number;
  extras: string[];
  aranaText: string;
}
interface DonHang {
  id: number;
  createdAt: string;
  items: DonHangItem[];
  tam_tinh?: number;
  phi_dich_vu?: number;
  vat?: number;
  tong_tien?: number;
  trangThaiMon?: ItemStatus[];
  orderStatus?: string;
}

const VAT_RATE = 0.1;
const SERVICE_RATE = 0.05;

const toNumber = (v: string | number) =>
  typeof v === "number"
    ? v
    : parseFloat(String(v).replace(/[.,](?=\d{3}\b)/g, ""));

const formatVND = (n: number) => n.toLocaleString("vi-VN") + " VND";
const getImageUrl = async (url?: string) => {
  return await layDuongDanHinhHopLe(url);
};
const normalizeVN = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const isCancelledStatus = (status?: string) => {
  if (!status) return false;
  const x = normalizeVN(status);
  return (
    x === "huy mon" || x === "huy" || x === "da huy" || x.startsWith("huy")
  );
};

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

/** Helpers gộp item trùng */
const makeItemKey = (it: DonHangItem) => {
  const extrasKey = [...it.extras].sort().join("|");
  const noteKey = (it.aranaText || "").trim().toLowerCase();
  const priceKey = String(it.monAn.gia);
  return `${it.monAn.id}__${noteKey}__${extrasKey}__${priceKey}`;
};
const mergeOrderItems = (items: DonHangItem[]): DonHangItem[] => {
  const map = new Map<string, DonHangItem>();
  for (const it of items) {
    const k = makeItemKey(it);
    const existed = map.get(k);
    if (existed) existed.quantity += it.quantity;
    else map.set(k, { ...it, extras: [...it.extras] });
  }
  return Array.from(map.values());
};

/** Map dữ liệu BE -> DonHang FE */
const mapBEToDonHang = (dh: any): DonHang => ({
  id: dh.id_don_hang,
  createdAt: dh.created_at,
  items: (dh.chi_tiet_don_hang || []).map((ct: any) => ({
    monAn: {
      id: ct.id_mon_an,
      ten_mon_an: ct.mon_an?.ten_mon_an || "Món",
      gia: String(ct.gia ?? 0),
      url_hinh: ct.mon_an?.url_hinh,
    },
    quantity: ct.so_luong,
    extras: [],
    aranaText: ct.ghi_chu || "",
  })),
  phi_dich_vu: Number(dh.phi_dich_vu ?? 0),
  vat: Number(dh.vat ?? 0),
  tong_tien: Number(dh.tong_tien ?? 0),
  orderStatus: dh.trang_thai_thanh_toan,
});

const ManHinhDonHang = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<DonHang[]>([]);
  const [extraPriceMap, setExtraPriceMap] = useState<Record<string, number>>(
    {}
  );

  /** Strip id trên URL (nhưng vẫn lưu storage) */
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

  /** Search sạch cho link quay lại */
  const buildSafeSearch = () => {
    const params = new URLSearchParams(location.search);
    params.delete("id_ban");
    params.delete("id_ban_an");
    params.delete("id_cua_hang");
    const s = params.toString();
    return s ? `?${s}` : "";
  };

  /** Bảng giá món thêm */
  useEffect(() => {
    layMonThemOptions(1, 200)
      .then((res) => {
        const items = res?.data?.data ?? [];
        const map: Record<string, number> = {};
        items.forEach((it: any) => {
          map[it.ten_mon_an] = Number(it.gia) || 0;
        });
        setExtraPriceMap(map);
      })
      .catch(() => {});
  }, []);

  const tinhGiaExtras = useCallback(
    (extras: string[]) =>
      extras.reduce((sum, name) => sum + (extraPriceMap[name] ?? 0), 0),
    [extraPriceMap]
  );

  const getItemStatus = useCallback((order: DonHang, itemTen: string) => {
    const nItem = normalizeVN(itemTen);
    const found = order.trangThaiMon?.find(
      (t) => normalizeVN(t.ten_mon) === nItem
    );
    return found?.trang_thai_che_bien;
  }, []);

  /** Lấy đơn CHƯA THANH TOÁN (ưu tiên storage; URL đã bị strip nếu có) */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idCH = Number(
      params.get("id_cua_hang") ?? getPersistedParam("id_cua_hang")
    );
    const idBan = Number(
      params.get("id_ban") ??
        params.get("id_ban_an") ??
        getPersistedParam("id_ban")
    );

    if (!idCH) {
      setOrders([]);
      return;
    }

    (async () => {
      try {
        const rs = await layDonChuaThanhToan(idCH, idBan);
        if (rs?.status === "success" && rs?.data) {
          const mapped: DonHang = mapBEToDonHang(rs.data);

          try {
            const resTT = await layTrangThaiMon(mapped.id);
            if (resTT.data?.trang_thai === "success") {
              mapped.trangThaiMon = resTT.data.du_lieu ?? [];
            }
          } catch (err) {
            console.error("Lỗi lấy trạng thái món ăn:", err);
          }

          setOrders([mapped]);
        } else {
          setOrders([]);
        }
      } catch (e) {
        console.error("fetchUnpaidOrder error:", e);
        setOrders([]);
      }
    })();
  }, [location.search]);

  /** Gộp item trùng + sort */
  const groupedOrders: DonHang[] = useMemo(() => {
    const map = new Map<number, DonHang>();
    for (const o of orders) {
      const key = o.id;
      if (!map.has(key)) {
        map.set(key, { ...o, items: mergeOrderItems(o.items) });
      } else {
        const g = map.get(key)!;
        g.createdAt =
          new Date(o.createdAt) < new Date(g.createdAt)
            ? o.createdAt
            : g.createdAt;
        g.items = mergeOrderItems([...g.items, ...o.items]);
        g.phi_dich_vu =
          typeof o.phi_dich_vu === "number" ? o.phi_dich_vu : g.phi_dich_vu;
        g.vat = typeof o.vat === "number" ? o.vat : g.vat;
        g.tong_tien =
          typeof o.tong_tien === "number" ? o.tong_tien : g.tong_tien;
        g.orderStatus = o.orderStatus || g.orderStatus;

        if (o.trangThaiMon?.length) {
          const exist = g.trangThaiMon ?? [];
          const merged = new Map<string, ItemStatus>();
          for (const it of [...exist, ...o.trangThaiMon])
            merged.set(normalizeVN(it.ten_mon), it);
          g.trangThaiMon = Array.from(merged.values());
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.id - b.id);
  }, [orders]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white shadow-md">
        <Link to={{ pathname: "/khachhang/mon-an", search: buildSafeSearch() }}>
          <ArrowBackIcon className="text-gray-700 hover:text-orange-600" />
        </Link>
        <h1 className="text-xl font-bold text-orange-600">Đơn hàng đã đặt</h1>
      </div>

      {/* Danh sách đơn */}
      <div className="p-4">
        {groupedOrders.length === 0 ? (
          <p className="text-center text-gray-500 mt-20">
            📦 Bạn chưa có đơn chưa thanh toán.
          </p>
        ) : (
          groupedOrders.map((order) => {
            const items = order.items;

            const subTotal = items.reduce((sum, it) => {
              const status = getItemStatus(order, it.monAn.ten_mon_an);
              if (isCancelledStatus(status)) return sum;
              const base = toNumber(it.monAn.gia);
              const extras = tinhGiaExtras(it.extras);
              return sum + (base + extras) * it.quantity;
            }, 0);

            const service = Math.round(subTotal * SERVICE_RATE);
            const vat = Math.round((subTotal + service) * VAT_RATE);
            const grandTotal = subTotal + service + vat;

            return (
              <div
                key={order.id}
                className="mb-6 bg-white p-4 rounded-xl shadow"
              >
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm text-gray-600">
                    Thời gian đặt:{" "}
                    {new Date(order.createdAt).toLocaleString("vi-VN")}
                  </p>
                  <span className="text-xs text-gray-400">#{order.id}</span>
                </div>

                {order.orderStatus && (
                  <p className="text-sm font-medium mb-2">
                    Trạng thái thanh toán:{" "}
                    <span
                      className={
                        normalizeVN(order.orderStatus).includes("huy")
                          ? "text-red-600"
                          : "text-green-600"
                      }
                    >
                      {order.orderStatus}
                    </span>
                  </p>
                )}

                <div className="flex flex-col gap-3">
                  {items.map((item, idx) => {
                    const trangThai = getItemStatus(
                      order,
                      item.monAn.ten_mon_an
                    );
                    const cancelled = isCancelledStatus(trangThai);
                    const giaExtras = tinhGiaExtras(item.extras);
                    const tongItem = cancelled
                      ? 0
                      : (toNumber(item.monAn.gia) + giaExtras) * item.quantity;
                    return (
                      <OrderItem
                        key={idx}
                        item={item}
                        cancelled={cancelled}
                        tongItem={tongItem}
                        trangThai={trangThai}
                      />
                    );
                  })}
                </div>

                {/* Tổng tiền */}
                <div className="mt-3 text-sm text-gray-700 space-y-1">
                  <div className="flex justify-between">
                    <span>Tạm tính</span>
                    <span>{formatVND(subTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí phục vụ (5%)</span>
                    <span>{formatVND(service)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VAT (10%)</span>
                    <span>{formatVND(vat)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-base font-semibold">
                    <span>Tổng cộng</span>
                    <span className="text-orange-600">
                      {formatVND(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ManHinhDonHang;
