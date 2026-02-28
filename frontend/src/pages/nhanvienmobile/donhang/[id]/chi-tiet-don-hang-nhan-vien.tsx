/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import orderApi, { Order, OrderItem } from "../../../../api/don-hang-api";
import { toast } from "react-toastify";

const statusColors: Record<string, { bg: string; dot: string; label: string }> =
  {
    "Chờ chế biến": {
      bg: "bg-blue-50 text-blue-700",
      dot: "bg-blue-500",
      label: "Chờ chế biến",
    },
    "Đang chế biến": {
      bg: "bg-amber-50 text-amber-700",
      dot: "bg-amber-400",
      label: "Đang chế biến",
    },
    "Đã phục vụ": {
      bg: "bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-400",
      label: "Đã phục vụ",
    },
    "Đã huỷ món": {
      bg: "bg-red-50 text-red-700",
      dot: "bg-red-400",
      label: "Đã huỷ món",
    },
  };

function formatCurrency(value?: number | string) {
  if (value === undefined || value === null || value === "") return "0";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0";
  return new Intl.NumberFormat("vi-VN").format(num);
}

export default function ChiTietDonHangNhanVien() {
  const { id } = useParams();
  const navigate = useNavigate();
  const orderId = Number(id);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["order-detail-staff", orderId],
    enabled: !!orderId,
    queryFn: async () => {
      const res = await orderApi.layChiTietDon(orderId);
      return res.data?.data || res.data?.du_lieu;
    },
  });

  const order: Order | undefined = data as Order | undefined;

  const stripVN = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();

  const normalizeItemStatus = useCallback((raw?: string) => {
    if (!raw) return "";
    const base = String(raw).trim();
    const simple = stripVN(base);
    const lower = base.toLowerCase();
    if (["pending"].includes(lower)) return "Chờ chế biến";
    if (["prepared", "processing"].includes(lower)) return "Đang chế biến";
    if (["served", "completed"].includes(lower)) return "Đã phục vụ";
    if (["cancelled", "canceled"].includes(lower)) return "Đã huỷ món";
    if (
      ["1", "cho", "chochebien"].includes(base) ||
      (simple.includes("cho") && simple.includes("chebien"))
    )
      return "Chờ chế biến";
    if (
      ["3", "dangchebien"].includes(base) ||
      (simple.includes("dang") && simple.includes("chebien"))
    )
      return "Đang chế biến";
    if (["4", "daphucvu"].includes(base) || simple.includes("phucvu"))
      return "Đã phục vụ";
    if (["5", "huy"].includes(base.toLowerCase()) || simple.includes("huy"))
      return "Đã huỷ món";
    return base;
  }, []);

  const normalizeOrderStatus = normalizeItemStatus;

  const getSelectColorClass = (status: string) => {
    const info = statusColors[status];
    if (!info) return "bg-white text-gray-800";
    return info.bg;
  };

  const [editMode, setEditMode] = useState(false);
  const [editableItems, setEditableItems] = useState<OrderItem[]>([]);
  const [originalItems, setOriginalItems] = useState<OrderItem[]>([]);
  const [orderStatus, setOrderStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (order?.chi_tiet_don_hang) {
      const mapped = order.chi_tiet_don_hang.map((it) => ({
        ...it,
        trang_thai_che_bien:
          normalizeItemStatus(
            it.trang_thai_che_bien || (it as any).trang_thai_mon || ""
          ) || "Chờ chế biến",
      }));
      setEditableItems(mapped as OrderItem[]);
      setOriginalItems(mapped as OrderItem[]);
      setOrderStatus(
        normalizeOrderStatus(order.trang_thai_don_hang || "Chờ chế biến")
      );
    }
  }, [order, normalizeItemStatus, normalizeOrderStatus]);

  const statusOptions = [
    "Chờ chế biến",
    "Đang chế biến",
    "Đã phục vụ",
    "Đã huỷ món",
  ];

  const allItemsServed = useMemo(
    () =>
      editableItems.length > 0 &&
      editableItems.every(
        (it) =>
          normalizeItemStatus(it.trang_thai_che_bien || "") === "Đã phục vụ"
      ),
    [editableItems, normalizeItemStatus]
  );

  const getStatusCode = (s: string) => {
    switch (s) {
      case "Chờ chế biến":
        return 1;
      case "Đang chế biến":
        return 3;
      case "Đã phục vụ":
        return 4;
      case "Đã huỷ món":
        return 5;
      default:
        return 0;
    }
  };

  const canTransition = (currentDisplay: string, targetDisplay: string) => {
    if (currentDisplay === targetDisplay) return true;
    const cur = getStatusCode(currentDisplay);
    const next = getStatusCode(targetDisplay);
    if (currentDisplay === "Đã phục vụ" || currentDisplay === "Đã huỷ món")
      return false;
    if (targetDisplay === "Đã huỷ món")
      return currentDisplay === "Chờ chế biến";
    if (next < cur) return false;
    return true;
  };

  const handleItemStatusChange = (idx: number, newStatus: string) => {
    setEditableItems((prev) => {
      const copy = [...prev];
      const cur = copy[idx];
      if (!cur) return prev;
      if (!canTransition(cur.trang_thai_che_bien || "", newStatus)) {
        if (
          newStatus === "Đã huỷ món" &&
          cur.trang_thai_che_bien !== "Chờ chế biến"
        ) {
          toast.warning("Chỉ huỷ được khi món đang 'Chờ chế biến'.");
        } else if (
          cur.trang_thai_che_bien === "Đã phục vụ" ||
          cur.trang_thai_che_bien === "Đã huỷ món"
        ) {
          toast.info("Món đã ở trạng thái cuối cùng.");
        } else {
          toast.warning("Không thể hạ trạng thái món.");
        }
        return prev;
      }
      copy[idx] = { ...cur, trang_thai_che_bien: newStatus };
      return copy;
    });
  };

  const handleOrderStatusSelect = (target: string) => {
    if (target === "Đã phục vụ" && !allItemsServed) {
      toast.warning(
        "Chỉ khi tất cả món 'Đã phục vụ' mới đặt đơn thành 'Đã phục vụ'."
      );
      return;
    }
    if (!canTransition(orderStatus, target)) {
      if (target === "Đã huỷ món" && orderStatus !== "Chờ chế biến") {
        toast.warning("Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'.");
      } else if (orderStatus === "Đã phục vụ" || orderStatus === "Đã huỷ món") {
        toast.info("Trạng thái đơn đã là cuối cùng.");
      } else {
        toast.warning("Không thể hạ trạng thái đơn.");
      }
      return;
    }
    setOrderStatus(target);
  };

  const hasItemChanges = useMemo(
    () =>
      editableItems.some(
        (it, i) =>
          it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien
      ),
    [editableItems, originalItems]
  );
  const orderStatusChanged = useMemo(
    () =>
      orderStatus !== normalizeOrderStatus(order?.trang_thai_don_hang || ""),
    [orderStatus, order, normalizeOrderStatus]
  );

  const handleSave = async () => {
    if (!order) return;
    if (!hasItemChanges && !orderStatusChanged) {
      toast.info("Không có thay đổi.");
      return;
    }
    setSaving(true);
    try {
      if (orderStatusChanged) {
        await orderApi.capNhatTrangThaiDon(order.id_don_hang, orderStatus);
      }
      if (hasItemChanges) {
        const mapDisplayToEnum = (s: string) => {
          switch (s) {
            case "Chờ chế biến":
              return "pending";
            case "Đang chế biến":
              return "prepared";
            case "Đã phục vụ":
              return "served";
            case "Đã huỷ món":
              return "cancelled";
            default:
              return s;
          }
        };
        const itemsPayload = editableItems
          .filter(
            (it, i) =>
              it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien
          )
          .map((it) => ({
            id_chi_tiet: (it as any).id_chi_tiet || it.id_chi_tiet_don || 0,
            trang_thai_che_bien: mapDisplayToEnum(it.trang_thai_che_bien || ""),
          }))
          .filter((x) => x.id_chi_tiet !== 0);
        if (itemsPayload.length > 0) {
          await orderApi.nvCapNhatTrangThaiNhieuMon({
            id_don_hang: order.id_don_hang,
            items: itemsPayload,
          });
        }
      }
      toast.success("Cập nhật thành công.");
      setEditMode(false);
      await refetch();
    } catch (e: any) {
      toast.error("Cập nhật thất bại.");
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditableItems(originalItems);
    setOrderStatus(
      normalizeOrderStatus(order?.trang_thai_don_hang || "Chờ chế biến")
    );
  };

  const displayedItems: OrderItem[] = useMemo(() => {
    if (!order?.chi_tiet_don_hang) return [];
    return order.chi_tiet_don_hang.map(
      (it: OrderItem & { trang_thai_mon?: string; trang_thai?: string }) => {
        const rawStatus =
          it.trang_thai_che_bien ?? it.trang_thai_mon ?? it.trang_thai ?? "";
        const normalized = normalizeItemStatus(rawStatus);
        return {
          ...it,
          trang_thai_che_bien: normalized || "Chờ chế biến",
        };
      }
    );
  }, [order, normalizeItemStatus]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-400/10 to-pink-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl bg-white/70 border border-gray-200 hover:bg-white shadow-sm text-sm font-medium backdrop-blur-sm"
          >
            ← Quay lại
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">
            Chi tiết đơn hàng #{orderId}
          </h1>
        </div>

        {isLoading || isFetching ? (
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl">
            Không tải được dữ liệu đơn hàng.
          </div>
        ) : !order ? (
          <div className="bg-white/70 border border-gray-200 p-8 rounded-2xl text-center text-gray-600">
            Không tìm thấy đơn hàng.
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 overflow-hidden flex flex-col h-[calc(100vh-180px)]">
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-200/60 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white flex-shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                    <span className="text-xl font-black">
                      #{order.id_don_hang}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-black leading-tight">
                      Đơn hàng bếp
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 text-white/70 text-sm mt-1">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                        Bàn {order.ban_an?.ten_ban || "?"}
                      </span>
                      <span>
                        {order.created_at
                          ? new Date(order.created_at).toLocaleString("vi-VN")
                          : ""}
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(order.tong_tien)} VNĐ
                      </span>
                    </div>
                  </div>
                </div>
                {order.trang_thai_don_hang && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="text-xs font-medium text-white/60 uppercase tracking-wider">
                        Trạng thái đơn
                      </div>
                      {(() => {
                        const normalized = normalizeOrderStatus(
                          order.trang_thai_don_hang as string | undefined
                        );
                        const info = statusColors[normalized] || {
                          bg: "bg-gray-100 text-gray-700",
                          dot: "bg-gray-400",
                          label: normalized || order.trang_thai_don_hang,
                        };
                        return (
                          <span
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${info.bg}`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${info.dot}`}
                            ></span>
                            {info.label}
                          </span>
                        );
                      })()}
                      {editMode && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/80">
                          Đang chỉnh sửa
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 sm:p-6 space-y-4">
                {(editMode ? editableItems : displayedItems).map(
                  (item: OrderItem, idx: number) => {
                    const statusInfo = statusColors[
                      item.trang_thai_che_bien || ""
                    ] || {
                      bg: "bg-gray-50 text-gray-600",
                      dot: "bg-gray-400",
                      label: item.trang_thai_che_bien || "Không xác định",
                    };
                    const changed =
                      editMode &&
                      originalItems[idx] &&
                      item.trang_thai_che_bien !==
                        originalItems[idx].trang_thai_che_bien;
                    return (
                      <div
                        key={idx}
                        className={`group bg-white/70 backdrop-blur-sm rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:shadow-lg hover:shadow-gray-900/5 ${
                          changed
                            ? "border-amber-400/60 ring-1 ring-amber-300/50"
                            : "border-gray-200/50"
                        }`}
                      >
                        {/* Mobile layout */}
                        <div className="flex flex-col md:hidden gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="text-base font-bold text-gray-900 line-clamp-2 mb-1 flex items-center gap-2">
                                {item.mon_an?.ten_mon_an || item.ten_mon_an}
                                {changed && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                    Đổi
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-sm text-gray-600">
                                <span>×{item.so_luong}</span>
                                <span className="font-medium">
                                  {formatCurrency(item.gia)} VNĐ
                                </span>
                              </div>
                            </div>
                            <div
                              className={`w-3 h-3 rounded-full ${statusInfo.dot}`}
                            ></div>
                          </div>
                          {!editMode ? (
                            <div
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.bg} w-fit`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${statusInfo.dot}`}
                              ></span>
                              {statusInfo.label}
                            </div>
                          ) : (
                            <select
                              value={item.trang_thai_che_bien}
                              onChange={(e) =>
                                handleItemStatusChange(idx, e.target.value)
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none border ${getSelectColorClass(
                                item.trang_thai_che_bien || ""
                              )}`}
                            >
                              {statusOptions.map((opt) => (
                                <option
                                  key={opt}
                                  value={opt}
                                  disabled={
                                    !canTransition(
                                      item.trang_thai_che_bien || "",
                                      opt
                                    )
                                  }
                                >
                                  {opt}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                        {/* Desktop layout */}
                        <div className="hidden md:flex md:flex-col lg:flex-row lg:items-center gap-6 h-full min-h-[140px]">
                          <div className="flex-1 min-w-0">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 h-full">
                              <div className="sm:col-span-2 flex flex-col justify-center">
                                <div className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">
                                  Tên món ăn
                                </div>
                                <div className="text-lg font-black text-gray-900 line-clamp-2 flex items-center gap-2">
                                  {item.mon_an?.ten_mon_an || item.ten_mon_an}
                                  {changed && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                      Đổi
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex sm:flex-col gap-4 sm:gap-2 justify-center">
                                <div className="flex-1 sm:flex-none">
                                  <div className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                                    Số lượng
                                  </div>
                                  <div className="inline-flex items-center bg-gray-100 rounded-lg px-3 py-1 w-full sm:w-auto justify-center">
                                    <span className="text-base font-black text-gray-900">
                                      ×{item.so_luong}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex-1 sm:flex-none sm:mt-2">
                                  <div className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                                    Giá tiền
                                  </div>
                                  <div className="text-base font-bold text-gray-900 text-center sm:text-left">
                                    {formatCurrency(item.gia)} VNĐ
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col justify-center">
                            <div className="text-xs font-medium text-gray-500 mb-3 uppercase tracking-wider">
                              Trạng thái món
                            </div>
                            {!editMode ? (
                              <div
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.bg} w-fit`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${statusInfo.dot}`}
                                ></span>
                                {statusInfo.label}
                              </div>
                            ) : (
                              <select
                                value={item.trang_thai_che_bien}
                                onChange={(e) =>
                                  handleItemStatusChange(idx, e.target.value)
                                }
                                className={`px-4 py-2 rounded-lg text-sm font-semibold focus:outline-none border ${getSelectColorClass(
                                  item.trang_thai_che_bien || ""
                                )}`}
                              >
                                {statusOptions.map((opt) => (
                                  <option
                                    key={opt}
                                    value={opt}
                                    disabled={
                                      !canTransition(
                                        item.trang_thai_che_bien || "",
                                        opt
                                      )
                                    }
                                  >
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200/60 bg-gray-50/80 backdrop-blur-sm flex-shrink-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-gray-600 flex items-center gap-4 flex-wrap">
                <span>
                  Tổng tiền:{" "}
                  <span className="font-bold text-gray-900">
                    {formatCurrency(order.tong_tien)} VNĐ
                  </span>
                </span>
                {editMode && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Trạng thái đơn:</span>
                    <select
                      value={orderStatus}
                      onChange={(e) => handleOrderStatusSelect(e.target.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none border shadow-sm cursor-pointer ${getSelectColorClass(
                        orderStatus
                      )}`}
                    >
                      {statusOptions.map((opt) => (
                        <option
                          key={opt}
                          value={opt}
                          disabled={
                            !canTransition(orderStatus, opt) ||
                            (opt === "Đã phục vụ" && !allItemsServed)
                          }
                        >
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-end">
                {!editMode && (
                  <>
                    <button
                      onClick={() => refetch()}
                      className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold shadow-md shadow-emerald-500/30 text-sm"
                    >
                      Làm mới
                    </button>
                    <button
                      onClick={() => setEditMode(true)}
                      className="px-5 py-2 rounded-xl bg-gray-500 text-white font-semibold shadow-md hover:bg-gray-400 text-sm"
                    >
                      Chỉnh sửa
                    </button>
                  </>
                )}
                {editMode && (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={
                        saving || (!hasItemChanges && !orderStatusChanged)
                      }
                      className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-md shadow-emerald-500/30 text-sm"
                    >
                      {saving ? "Đang lưu..." : "Lưu"}
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={saving}
                      className="px-5 py-2 rounded-xl bg-gray-300 hover:bg-gray-400 disabled:opacity-50 text-gray-900 font-semibold text-sm"
                    >
                      Hủy
                    </button>
                    <button
                      onClick={() => refetch()}
                      disabled={saving}
                      className="px-5 py-2 rounded-xl bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 font-semibold text-sm disabled:opacity-50"
                    >
                      Làm mới
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
