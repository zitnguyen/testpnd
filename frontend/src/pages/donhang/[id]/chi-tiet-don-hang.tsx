/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import orderApi from "../../../api/don-hang-api";
import { toast } from "react-toastify";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ReceiptIcon from "@mui/icons-material/Receipt";
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
import StoreIcon from "@mui/icons-material/Store";
import EventIcon from "@mui/icons-material/Event";
import PaymentIcon from "@mui/icons-material/Payment";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Button, Paper, Card, CardContent, Chip, Divider } from "@mui/material";
import InHopThoai from "../../../components/thungan/hopthoai/in-hop-thoai";
import ThanhToanHopThoai from "../../../components/thungan/hopthoai/thanh-toan-hop-thoai";

export default function ChiTietDonHang() {
  const { id } = useParams();
  const [order, setOrder] = useState<any | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [table, setTable] = useState<any | null>(null);
  const [store, setStore] = useState<any | null>(null); // cửa hàng
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  // Edit state (admin detail page)
  const [editMode, setEditMode] = useState(false);
  const [editableItems, setEditableItems] = useState<any[]>([]);
  const [originalItems, setOriginalItems] = useState<any[]>([]);
  const [orderDisplayStatus, setOrderDisplayStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [showInHopThoai, setShowInHopThoai] = useState(false);
  const [showThanhToanHopThoai, setShowThanhToanHopThoai] = useState(false);

  const deriveDisplayDate = useCallback((raw: any, ctx?: any): string => {
    if (!raw) return "";
    if (typeof raw === "string" && /\d{1,2}\/\d{1,2}\//.test(raw)) return raw;
    const candidates: any[] = [];
    if (raw) candidates.push(raw);
    const context = ctx || {};
    [
      context.created_at,
      context.ngay_tao,
      context.ngay_tao_goc,
      context.updated_at,
    ].forEach((v: any) => v && candidates.push(v));
    for (const val of candidates) {
      const d = new Date(val);
      if (!isNaN(d.getTime())) {
        return d.toLocaleString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
      }
    }
    return "";
  }, []);

  const fetchOrderDetail = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await orderApi.layChiTietDon(parseInt(id));
      const orderData =
        response.data?.data ||
        response.data?.du_lieu ||
        (response.data?.status === "success" ? response.data : null);
      if (orderData) {
        const od: any = orderData;
        od.ngay_tao_goc = od.ngay_tao || od.created_at;
        od.ngay_tao = deriveDisplayDate(od.ngay_tao_goc, od);
        setOrder(od);
        const items = od.chi_tiet_don_hang || [];
        setOrderItems(items);
        setEditableItems(items.map((i: any) => ({ ...i })));
        setOriginalItems(items.map((i: any) => ({ ...i })));
        setOrderDisplayStatus(od.trang_thai_don_hang || "Chờ chế biến");
        setTable({
          id_ban_an: od.id_ban_an,
          ten_ban: od.ban_an?.ten_ban || `Bàn ${od.id_ban_an}`,
          suc_chua: od.ban_an?.suc_chua || 4,
        });
        const storeId =
          od.cua_hang?.id_cua_hang ||
          od.id_cua_hang ||
          od.ban_an?.cua_hang?.id_cua_hang ||
          od.ban_an?.id_cua_hang;
        const storeName =
          od.cua_hang?.ten_cua_hang ||
          od.ten_cua_hang ||
          od.ban_an?.cua_hang?.ten_cua_hang ||
          od.ban_an?.ten_cua_hang ||
          "Cửa hàng";
        setStore({ id_cua_hang: storeId, ten_cua_hang: storeName });
      } else {
        toast.error(
          "Không tìm thấy đơn hàng hoặc định dạng dữ liệu không đúng"
        );
      }
    } catch (error) {
      console.error("Error fetching order detail:", error);
      toast.error("Không thể tải chi tiết đơn hàng");
    } finally {
      setLoading(false);
    }
  }, [id, deriveDisplayDate]);

  useEffect(() => {
    fetchOrderDetail();
  }, [fetchOrderDetail]);

  useEffect(() => {
    if (orderItems.length > 0) {
      const calculatedTotal = orderItems.reduce((sum, item) => {
        return sum + (item.mon_an?.gia || 0) * item.so_luong;
      }, 0);

      if (order) {
        setOrder((prevOrder: any) => {
          if (prevOrder.tong_tien !== calculatedTotal) {
            return {
              ...prevOrder,
              tong_tien: calculatedTotal,
            };
          }
          return prevOrder;
        });
      }
    }
  }, [orderItems, order]);

  useEffect(() => {
    if (!order) return;
    const code =
      typeof order.trang_thai_don_hang === "string"
        ? parseInt(order.trang_thai_don_hang)
        : order.trang_thai_don_hang;
    const rawStatus = (order.trang_thai_don_hang || "")
      .toString()
      .toLowerCase()
      .trim();
    const canceled =
      code === 5 || rawStatus.includes("hủy") || rawStatus.includes("huỷ");
    if (canceled) {
      setOrderItems((prev) =>
        prev.map((it) => ({ ...it, trang_thai_che_bien: "Đã huỷ món" }))
      );
    }
  }, [order]);

  // Format currency
  const formatCurrency = (amount: number): string => {
    if (isNaN(amount)) amount = 0;
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // Get order status
  const getOrderStatus = (): string => {
    if (!order) return "";

    if (typeof order.trang_thai_thanh_toan === "number") {
      return order.trang_thai_thanh_toan > 0
        ? "Đã thanh toán"
        : "Chưa thanh toán";
    }

    const s = (order.trang_thai_thanh_toan || "").toString().toLowerCase();
    return s === "paid" ||
      s === "đã thanh toán" ||
      s === "da_thanh_toan" ||
      s === "da thanh toan"
      ? "Đã thanh toán"
      : "Chưa thanh toán";
  };

  const getOrderProcessingStatus = (): {
    text: string;
    color: "info" | "warning" | "success" | "error";
  } => {
    if (!order) return { text: "Chờ chế biến", color: "info" };

    const statusCode =
      typeof order.trang_thai_don_hang === "string"
        ? parseInt(order.trang_thai_don_hang)
        : order.trang_thai_don_hang;

    switch (statusCode) {
      case 1:
        return { text: "Chờ chế biến", color: "info" };
      case 3:
        return { text: "Đang chế biến", color: "warning" };
      case 4:
        return { text: "Đã phục vụ", color: "success" };
      case 5:
        return { text: "Đã huỷ món", color: "error" };
      default:
        if (typeof order.trang_thai_don_hang === "string") {
          if (order.trang_thai_don_hang === "Chờ chế biến")
            return { text: "Chờ chế biến", color: "info" };
          if (order.trang_thai_don_hang === "Đang chế biến")
            return { text: "Đang chế biến", color: "warning" };
          if (order.trang_thai_don_hang === "Đã phục vụ")
            return { text: "Đã phục vụ", color: "success" };
          const lowered = order.trang_thai_don_hang.toLowerCase();
          if (lowered.includes("hủy") || lowered.includes("huỷ"))
            return { text: "Đã huỷ món", color: "error" };
        }
        return { text: "Chờ chế biến", color: "info" };
    }
  };

  const getItemProcessingStatus = (
    status?: string | null
  ): {
    text: string;
    color: "info" | "warning" | "success" | "error";
  } => {
    const orderStatusRaw = (
      typeof order?.trang_thai_don_hang === "string"
        ? order.trang_thai_don_hang
        : getOrderProcessingStatus().text
    )
      .toString()
      .toLowerCase();

    if (orderStatusRaw.includes("hủy") || orderStatusRaw.includes("huỷ")) {
      return { text: "Đã huỷ món", color: "error" };
    }

    // Ưu tiên trạng thái thực tế của từng món để tránh override (fix: tất cả hiện "Đang chế biến")
    if (!status) return { text: "Chờ chế biến", color: "info" };

    const normalized = status.toLowerCase().trim();

    if (
      normalized.includes("hủy") ||
      normalized.includes("huỷ") ||
      normalized.includes("huy")
    ) {
      return { text: "Đã huỷ món", color: "error" };
    }
    if (
      normalized.includes("phục vụ") ||
      normalized.includes("phuc vu") ||
      normalized.includes("phucvu")
    ) {
      return { text: "Đã phục vụ", color: "success" };
    }
    if (normalized.includes("đang") || normalized.includes("dang")) {
      return { text: "Đang chế biến", color: "warning" };
    }
    if (normalized.includes("chờ") || normalized.includes("cho")) {
      return { text: "Chờ chế biến", color: "info" };
    }

    return { text: status, color: "info" };
  };

  const normalizeDisplayStatus = (raw: string): string => {
    if (!raw) return "Chờ chế biến";
    const v = raw.toString().trim();
    if (["1", "Chờ chế biến", "Cho", "cho", "wait"].includes(v))
      return "Chờ chế biến";
    if (["3", "Đang chế biến", "Dang che bien", "dang"].includes(v))
      return "Đang chế biến";
    if (
      ["4", "Đã phục vụ", "Da phuc vu", "phuc vu"].includes(v) ||
      v.toLowerCase().includes("phục vụ")
    )
      return "Đã phục vụ";
    if (
      ["5"].includes(v) ||
      v.toLowerCase().includes("huỷ") ||
      v.toLowerCase().includes("hủy") ||
      v.toLowerCase().includes("huy")
    )
      return "Đã huỷ món";
    return v;
  };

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

  const canTransition = (current: string, target: string) => {
    if (current === target) return true;
    if (current === "Đã phục vụ" || current === "Đã huỷ món") return false;
    if (target === "Đã huỷ món") return current === "Chờ chế biến";
    const cur = getStatusCode(current);
    const next = getStatusCode(target);
    if (next < cur) return false;
    return true;
  };

  const statusOptions = [
    "Chờ chế biến",
    "Đang chế biến",
    "Đã phục vụ",
    "Đã huỷ món",
  ];

  const allItemsServed = (items: any[]) =>
    items.every(
      (i) =>
        normalizeDisplayStatus(i.trang_thai_che_bien || "") === "Đã phục vụ"
    );

  const handleItemEditChange = (idx: number, newStatus: string) => {
    setEditableItems((prev) => {
      const copy = [...prev];
      const cur = copy[idx];
      if (!cur) return prev;
      const currentDisplay = normalizeDisplayStatus(
        cur.trang_thai_che_bien || ""
      );
      if (!canTransition(currentDisplay, newStatus)) return prev;
      copy[idx] = { ...cur, trang_thai_che_bien: newStatus };
      return copy;
    });
  };

  const handleOrderStatusSelect = (target: string) => {
    const current = normalizeDisplayStatus(orderDisplayStatus);
    if (target === "Đã phục vụ" && !allItemsServed(editableItems)) {
      toast.warning(
        "Chỉ khi tất cả món 'Đã phục vụ' mới đặt đơn thành 'Đã phục vụ'."
      );
      return;
    }
    if (!canTransition(current, target)) {
      if (target === "Đã huỷ món" && current !== "Chờ chế biến")
        toast.warning("Chỉ huỷ được khi đơn đang 'Chờ chế biến'.");
      else if (current === "Đã phục vụ" || current === "Đã huỷ món")
        toast.info("Trạng thái cuối cùng, không thể đổi.");
      else toast.warning("Không thể hạ trạng thái đơn.");
      return;
    }
    setOrderDisplayStatus(target);
  };

  const hasItemChanges = editableItems.some(
    (it, i) => it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien
  );
  const orderStatusChanged =
    normalizeDisplayStatus(order?.trang_thai_don_hang || "") !==
    orderDisplayStatus;

  const handleSave = async () => {
    if (!order) return;
    if (!hasItemChanges && !orderStatusChanged) {
      toast.info("Không có thay đổi");
      return;
    }
    setSaving(true);
    try {
      if (orderStatusChanged) {
        await orderApi.capNhatTrangThaiDon(
          order.id_don_hang,
          orderDisplayStatus
        );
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
            id_chi_tiet: it.id_chi_tiet_don || it.id_chi_tiet,
            trang_thai_che_bien: mapDisplayToEnum(it.trang_thai_che_bien),
          }))
          .filter((x) => x.id_chi_tiet);
        if (itemsPayload.length) {
          await orderApi.nvCapNhatTrangThaiNhieuMon({
            id_don_hang: order.id_don_hang,
            items: itemsPayload,
          });
        }
      }
      toast.success("Cập nhật thành công");
      await fetchOrderDetail();
      setEditMode(false);
    } catch (e) {
      toast.error("Lưu thất bại");
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditableItems(originalItems.map((i) => ({ ...i })));
    setOrderDisplayStatus(
      normalizeDisplayStatus(order?.trang_thai_don_hang || "Chờ chế biến")
    );
  };

  // Calculate total amount
  const calculateTotal = (): number => {
    if (!order) return 0;

    const tongTien =
      typeof order.tong_tien === "string"
        ? parseFloat(order.tong_tien)
        : order.tong_tien || 0;
    const vat =
      typeof order.vat === "string" ? parseFloat(order.vat) : order.vat || 0;
    const phiDichVu =
      typeof order.phi_dich_vu === "string"
        ? parseFloat(order.phi_dich_vu)
        : order.phi_dich_vu || 0;

    return tongTien + vat + phiDichVu;
  };

  const handlePrintInvoice = () => setShowInHopThoai(true);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 bg-gray-50">
            <div className="flex justify-center items-center h-full">
              <div className="animate-pulse text-lg font-medium text-gray-500">
                Đang tải thông tin đơn hàng...
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!order || !table) {
    return (
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 bg-gray-50">
            <div className="flex justify-center items-center h-full">
              <div className="text-center">
                <div className="text-gray-500 text-lg font-medium mb-4">
                  Không tìm thấy đơn hàng
                </div>
                <Link
                  to="/admin/don-hang"
                  className="px-4 py-2 bg-[#DE6604] text-white rounded-lg hover:bg-[#c25603]"
                >
                  Quay lại danh sách
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const isOrderPaid = () => {
    if (!order) return false;

    if (typeof order.trang_thai_thanh_toan === "number") {
      return order.trang_thai_thanh_toan > 0;
    }

    return (
      order.trang_thai_thanh_toan === "paid" ||
      order.trang_thai_thanh_toan === "Đã thanh toán"
    );
  };

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6 bg-gray-50">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.history.back()}
                className="flex items-center px-4 py-2 border border-[#DE6604] text-[#DE6604] hover:bg-[rgba(222,102,4,0.05)] rounded-lg font-medium shadow-sm"
              >
                <ArrowBackIcon fontSize="small" className="mr-1" />
                Quay lại
              </button>
              <div className="flex gap-2 flex-wrap">
                <Chip
                  label={getOrderProcessingStatus().text}
                  color={getOrderProcessingStatus().color}
                  sx={{ fontSize: "0.75rem", fontWeight: 600, py: 1 }}
                />
                <Chip
                  label={getOrderStatus()}
                  color={
                    order.trang_thai_thanh_toan === "paid" ||
                    order.trang_thai_thanh_toan === "Đã thanh toán"
                      ? "success"
                      : "error"
                  }
                  sx={{ fontSize: "0.75rem", fontWeight: 600, py: 1 }}
                />
              </div>
            </div>
            {/* Edit controls relocated */}
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => fetchOrderDetail()}
                disabled={loading || saving}
                aria-label="Làm mới dữ liệu đơn hàng"
                title="Làm mới dữ liệu"
                className="flex items-center px-3 py-2 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium shadow-sm disabled:opacity-50"
              >
                <RefreshIcon fontSize="small" className="mr-1" />
                Làm mới
              </button>
              {!editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm font-semibold hover:bg-gray-400 transition-colors shadow"
                >
                  Chỉnh sửa trạng thái
                </button>
              )}
              {editMode && (
                <>
                  <div className="flex items-center gap-2 text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
                    <span className="text-gray-600 font-medium">Đơn:</span>
                    <select
                      aria-label="Trạng thái đơn"
                      value={normalizeDisplayStatus(orderDisplayStatus)}
                      onChange={(e) => handleOrderStatusSelect(e.target.value)}
                      className="bg-transparent font-semibold focus:outline-none cursor-pointer"
                    >
                      {statusOptions.map((opt) => (
                        <option
                          key={opt}
                          value={opt}
                          disabled={
                            (opt === "Đã phục vụ" &&
                              !allItemsServed(editableItems)) ||
                            !canTransition(
                              normalizeDisplayStatus(orderDisplayStatus),
                              opt
                            )
                          }
                        >
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleSave}
                    disabled={
                      saving || (!hasItemChanges && !orderStatusChanged)
                    }
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold shadow"
                  >
                    {saving ? "Đang lưu..." : "Lưu"}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 text-gray-800 rounded-lg text-sm font-semibold"
                  >
                    Hủy
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Order Detail Header */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 4,
              borderRadius: 2,
              borderTop: "4px solid #DE6604",
            }}
          >
            <h1 className="text-2xl font-bold text-center mb-6">
              Chi Tiết Đơn Hàng #{order.id_don_hang.toString().padStart(3, "0")}
            </h1>

            {/* Order Metadata */}
            <div
              className={`grid grid-cols-1 ${
                !isOrderPaid() || isOrderPaid()
                  ? "lg:grid-cols-3"
                  : "lg:grid-cols-2"
              } gap-8`}
            >
              <Card
                variant="outlined"
                sx={{ borderRadius: 2, boxShadow: "none" }}
              >
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <ReceiptIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">Mã đơn hàng</span>
                      <span className="font-semibold">
                        ĐH
                        {order.id_don_hang.toString().padStart(3, "0")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <TableRestaurantIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">Bàn</span>
                      <span className="font-semibold">
                        {table.ten_ban} (Sức chứa: {table.suc_chua} người)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StoreIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">
                        Tên cửa hàng
                      </span>
                      <span className="font-semibold">
                        {store?.ten_cua_hang
                          ? `${store.ten_cua_hang}`
                          : "Cửa hàng"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                variant="outlined"
                sx={{ borderRadius: 2, boxShadow: "none" }}
              >
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <PaymentIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">
                        Trạng thái thanh toán
                      </span>
                      <span
                        className={`font-semibold ${
                          order.id_thanh_toan > 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {getOrderStatus()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <EventIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">
                        Thời gian đặt
                      </span>
                      <span className="font-semibold">
                        {order.ngay_tao ||
                          deriveDisplayDate(order.created_at, order) ||
                          "Không có dữ liệu"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <PaymentIcon sx={{ color: "#DE6604" }} />
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500">
                        Trạng thái đơn hàng
                      </span>
                      <span
                        className={`font-semibold ${
                          getOrderProcessingStatus().color === "success"
                            ? "text-green-600"
                            : getOrderProcessingStatus().color === "warning"
                            ? "text-amber-600"
                            : getOrderProcessingStatus().color === "error"
                            ? "text-red-600"
                            : "text-blue-600"
                        }`}
                      >
                        {getOrderProcessingStatus().text}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {!isOrderPaid() ? (
                <Card
                  variant="outlined"
                  sx={{ borderRadius: 2, boxShadow: "none" }}
                >
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold">
                        Tóm tắt thanh toán
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
                        Chưa thanh toán
                      </span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tạm tính</span>
                        <span className="font-medium">
                          {formatCurrency(order.tong_tien)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">VAT</span>
                        <span className="font-medium">
                          {formatCurrency(order.vat)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phí dịch vụ</span>
                        <span className="font-medium">
                          {formatCurrency(order.phi_dich_vu)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="font-semibold">Tổng</span>
                        <span className="font-bold text-[#DE6604]">
                          {formatCurrency(calculateTotal())}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="contained"
                      fullWidth
                      onClick={() => setShowThanhToanHopThoai(true)}
                      sx={{
                        bgcolor: "#DE6604",
                        "&:hover": { bgcolor: "#c25603" },
                        mt: 1,
                      }}
                    >
                      Thanh toán
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  variant="outlined"
                  sx={{ borderRadius: 2, boxShadow: "none" }}
                >
                  <CardContent className="flex flex-col gap-4 justify-between h-full">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold">Thanh toán</h3>
                      <Chip
                        label="Đã thanh toán"
                        color="success"
                        size="small"
                      />
                    </div>
                    <div className="mt-auto">
                      <Button
                        variant="contained"
                        fullWidth
                        onClick={() => setShowInHopThoai(true)}
                        startIcon={<ReceiptIcon />}
                        sx={{
                          bgcolor: "#4caf50",
                          "&:hover": { bgcolor: "#388e3c" },
                        }}
                      >
                        In hóa đơn
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </Paper>

          {/* Order Items Table */}
          <Paper
            elevation={0}
            sx={{ borderRadius: 2, mb: 4, overflow: "hidden" }}
          >
            <div className="bg-[#DE6604] text-white py-3 px-4">
              <h2 className="text-lg font-semibold">Chi tiết các món</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold">STT</th>
                    <th className="px-4 py-3 font-semibold">Hình ảnh</th>
                    <th className="px-4 py-3 font-semibold">Tên món</th>
                    <th className="px-4 py-3 font-semibold text-center">
                      Đơn giá
                    </th>
                    <th className="px-4 py-3 font-semibold text-center">
                      Số lượng
                    </th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Thành tiền
                    </th>
                    <th className="px-4 py-3 font-semibold">Ghi chú</th>
                    <th className="px-4 py-3 font-semibold text-center">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(editMode ? editableItems : orderItems).map(
                    (item, index) => (
                      <tr
                        key={item.id_chi_tiet_don}
                        className={`border-t border-gray-200 hover:bg-gray-50 transition-colors ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >
                        <td className="px-4 py-3 font-medium">{index + 1}</td>
                        <td className="px-4 py-3">
                          <div className="w-16 h-16 overflow-hidden rounded-lg border border-gray-200 shadow-sm">
                            <img
                              src={item.mon_an?.url_hinh || "/default-food.jpg"}
                              alt={item.mon_an?.ten_mon_an || "Món ăn"}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "/default-food.jpg";
                              }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-medium">
                              {item.mon_an?.ten_mon_an}
                            </div>
                            <div className="text-xs text-gray-500">
                              {item.mon_an?.mo_ta}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {formatCurrency(item.mon_an?.gia || 0)}
                        </td>
                        <td className="px-4 py-3 text-center font-medium">
                          {item.so_luong}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {formatCurrency(
                            (item.mon_an?.gia || 0) * item.so_luong
                          )}
                        </td>
                        <td className="px-4 py-3 align-middle max-w-[200px]">
                          {item.ghi_chu ? (
                            <span className="text-sm text-gray-700 block overflow-hidden text-ellipsis whitespace-nowrap">
                              {item.ghi_chu}
                            </span>
                          ) : (
                            <span className="text-xs italic text-gray-400">
                              (Không)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-center">
                            {!editMode ? (
                              (() => {
                                const status = getItemProcessingStatus(
                                  item.trang_thai_che_bien
                                );
                                return (
                                  <Chip
                                    label={status.text}
                                    color={status.color}
                                    size="small"
                                    sx={{ fontWeight: 500 }}
                                  />
                                );
                              })()
                            ) : (
                              <select
                                value={normalizeDisplayStatus(
                                  item.trang_thai_che_bien || ""
                                )}
                                onChange={(e) =>
                                  handleItemEditChange(index, e.target.value)
                                }
                                className="px-2 py-1 border rounded text-sm font-medium"
                              >
                                {statusOptions.map((opt) => (
                                  <option
                                    key={opt}
                                    value={opt}
                                    disabled={
                                      !canTransition(
                                        normalizeDisplayStatus(
                                          item.trang_thai_che_bien || ""
                                        ),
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
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </Paper>
        </main>
      </div>
      {showInHopThoai && (
        <InHopThoai
          onClose={() => setShowInHopThoai(false)}
          tableName={table?.ten_ban || `Bàn ${table?.id_ban_an || ""}`}
          orderDetail={order}
        />
      )}
      {showThanhToanHopThoai && (
        <ThanhToanHopThoai
          onClose={() => setShowThanhToanHopThoai(false)}
          tableName={table?.ten_ban || `Bàn ${table?.id_ban_an || ""}`}
          orderDetail={order}
          onPaySuccess={async () => {
            setShowThanhToanHopThoai(false);
            await fetchOrderDetail();
            setShowInHopThoai(true);
          }}
        />
      )}
    </div>
  );
}
