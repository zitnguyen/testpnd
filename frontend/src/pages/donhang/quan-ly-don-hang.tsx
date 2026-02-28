import AddButton from "../../components/admin/nut-them";
import { useState, useEffect } from "react";
import { DonHang } from "../../types/types";
import type { Order, OrderItem } from "../../api/don-hang-api";
import { useNavigate } from "react-router-dom";
import orderApi from "../../api/don-hang-api";
import banApi from "../../api/ban-api";
import { toast } from "react-toastify";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PaymentIcon from "@mui/icons-material/Payment";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CancelIcon from "@mui/icons-material/Cancel";
import type { BanAnResponse } from "../../api/ban-api";

import {
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  TextField,
  IconButton,
  Box,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
} from "@mui/material";

export default function QuanLyDonHang() {
  // ===== Tables state =====
  const [tables, setTables] = useState<BanAnResponse[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);
  const [tablePage, setTablePage] = useState(1);
  const [tablePerPage, setTablePerPage] = useState(50);
  const [tableTotal, setTableTotal] = useState(0);

  // ===== Orders state =====
  const [orders, setOrders] = useState<DonHang[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalOrdersCount, setTotalOrdersCount] = useState<number>(0);

  // ===== Fetch tables (đồng bộ BE: /get-ban-an-lay-danh-sach?page=&per_page=) =====
  const fetchTables = async (p = tablePage, pp = tablePerPage) => {
    try {
      setLoadingTables(true);
      const res = await banApi.layTatCaBan(p, pp);
      const payload: any = res.data;
      const root = payload?.data?.data ? payload.data : payload;
      const list: BanAnResponse[] = root?.data ?? [];
      const total: number = root?.total ?? list.length ?? 0;
      const per_page: number = root?.per_page ?? pp;

      setTables(list);
      setTableTotal(total);
      setTablePerPage(per_page);
    } catch (err) {
      console.error("Error fetching tables:", err);
      toast.error("Không thể tải danh sách bàn");
    } finally {
      setLoadingTables(false);
    }
  };

  // ===== Fetch orders =====
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const idCuaHang = 1;
      const response = await orderApi.layDonTheoCuaHang(idCuaHang);

      if (
        response.data &&
        response.data.message === "Successfully" &&
        response.data.donhang
      ) {
        const transformedOrders: DonHang[] = response.data.donhang.map(
          (order: any) => {
            const baseAmount =
              typeof order.tong_tien === "string"
                ? parseFloat(order.tong_tien)
                : order.tong_tien || 0;

            const vat =
              typeof order.vat === "string"
                ? parseFloat(order.vat)
                : order.vat || 0;

            const phiDichVu =
              typeof order.phi_dich_vu === "string"
                ? parseFloat(order.phi_dich_vu)
                : order.phi_dich_vu || 0;

            let paymentStatus = 0;
            if (typeof order.trang_thai_thanh_toan === "number") {
              paymentStatus = order.trang_thai_thanh_toan > 0 ? 1 : 0;
            } else if (typeof order.trang_thai_thanh_toan === "string") {
              paymentStatus =
                order.trang_thai_thanh_toan === "paid" ||
                order.trang_thai_thanh_toan === "Đã thanh toán"
                  ? 1
                  : 0;
            }

            return {
              id_don_hang: order.id_don_hang,
              id_ban_an: order.id_ban_an,
              id_cua_hang: order.id_cua_hang,
              tong_tien: baseAmount,
              phi_dich_vu: phiDichVu,
              vat: vat,
              trang_thai_thanh_toan: paymentStatus,
              trang_thai_don_hang: order.trang_thai_don_hang,
              ngay_tao: order.ngay_tao || order.created_at || "",
            };
          }
        );

        transformedOrders.sort(
          (a, b) =>
            new Date(b.ngay_tao).getTime() - new Date(a.ngay_tao).getTime()
        );

        setOrders(transformedOrders);
        setTotalOrdersCount(transformedOrders.length);
      } else {
        console.error("Invalid API response format");
        setError("Không thể tải danh sách đơn hàng");
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Không thể tải danh sách đơn hàng");
      toast.error("Không thể tải danh sách đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  useEffect(() => {
    fetchOrders();
  }, []);

  // ===== Helpers: bàn =====
  const getTableName = (id_ban_an: number): string => {
    const table = tables.find((table) => table.id_ban_an === id_ban_an);
    return table ? table.ten_ban : `Bàn ${id_ban_an}`;
  };

  const layTrangThaiBan = (id_ban_an: number): string => {
    const t = tables.find((x) => x.id_ban_an === id_ban_an);
    const raw = (t?.trang_thai ?? "Không xác định").toString().trim();
    const lower = raw.normalize("NFC").toLowerCase();
    if (["trống", "trong", "empty", "available"].includes(lower))
      return "trống";
    if (["đang dùng", "dang dung", "occupied", "busy"].includes(lower))
      return "đang dùng";
    return "Không xác định";
  };

  // ===== Helpers: tiền/TT thanh toán/TT đơn =====
  const formatCurrency = (amount: number): string =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);

  const getPaymentStatus = (
    id_thanh_toan: number
  ): { text: string; className: string; color: "success" | "error" } => {
    if (id_thanh_toan === 0) {
      return {
        text: "Chưa thanh toán",
        className: "bg-red-100 text-red-800",
        color: "error",
      };
    }
    return {
      text: "Đã thanh toán",
      className: "bg-green-100 text-green-800",
      color: "success",
    };
  };

  const getOrderStatusCode = (displayStatus: string): number => {
    switch (displayStatus) {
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

  const normalizeDisplayStatus = (raw: any): string => {
    if (raw === null || raw === undefined) return "Chờ chế biến";
    const str = raw.toString().trim();
    if (["1", "Chờ chế biến", "Cho", "Wait", "Waiting"].includes(str))
      return "Chờ chế biến";
    if (["3", "Đang chế biến", "Dang che bien", "Cooking"].includes(str))
      return "Đang chế biến";
    if (["4", "Đã phục vụ", "Da phuc vu", "Served"].includes(str))
      return "Đã phục vụ";
    if (
      ["5", "Đã huỷ món", "Da huy", "Canceled", "Cancelled"].includes(str) ||
      str.toLowerCase().includes("hu")
    )
      return "Đã huỷ món";
    return "Chờ chế biến";
  };

  const canTransition = (currentDisplay: string, targetDisplay: string) => {
    if (currentDisplay === targetDisplay) return true;
    const cur = getOrderStatusCode(currentDisplay);
    const next = getOrderStatusCode(targetDisplay);
    if (currentDisplay === "Đã phục vụ" || currentDisplay === "Đã huỷ món")
      return false;
    if (targetDisplay === "Đã huỷ món")
      return currentDisplay === "Chờ chế biến";
    if (next < cur) return false;
    return true;
  };

  const getOrderStatusDisplay = (dbStatus: string | number): string => {
    const statusCode =
      typeof dbStatus === "string" ? parseInt(dbStatus) : dbStatus;
    if (isNaN(statusCode as any)) {
      if (typeof dbStatus === "string") {
        if (dbStatus === "W" || dbStatus === "waiting") return "Chờ chế biến";
        if (dbStatus === "C" || dbStatus === "cooking") return "Đang chế biến";
        if (dbStatus === "S" || dbStatus === "served") return "Đã phục vụ";
        if (dbStatus === "X" || dbStatus === "canceled") return "Đã huỷ món";
      }
      return "Chờ chế biến";
    }
    switch (statusCode) {
      case 1:
        return "Chờ chế biến";
      case 3:
        return "Đang chế biến";
      case 4:
        return "Đã phục vụ";
      case 5:
        return "Đã huỷ món";
      default:
        return "Chờ chế biến";
    }
  };

  // ===== UI state =====
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "paid" | "unpaid">(
    "all"
  );
  const [orderFilter, setOrderFilter] = useState<
    "all" | "wait" | "cook" | "served" | "canceled"
  >("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  // ===== Stats =====
  const totalOrders = orders.length;
  const completedOrders = orders.filter(
    (o) => o.trang_thai_thanh_toan > 0
  ).length;
  const pendingOrders = totalOrders - completedOrders;
  const totalRevenue = orders.reduce((sum, order) => sum + order.tong_tien, 0);
  const canceledOrders = orders.filter((o) => {
    const st = (o.trang_thai_don_hang || "").toString().toLowerCase();
    if (st === "5" || st === "05") return true;
    return st.includes("hủy") || st.includes("huỷ");
  }).length;

  // ===== Filter + pagination (orders) =====
  const normalizeOrderStatus = (
    raw: string | number | undefined
  ): "wait" | "cook" | "served" | "canceled" => {
    if (raw === undefined || raw === null) return "wait";
    const num = typeof raw === "string" ? parseInt(raw) : raw;
    if (!isNaN(num as any)) {
      if (num === 1) return "wait";
      if (num === 3) return "cook";
      if (num === 4) return "served";
      if (num === 5) return "canceled";
    }
    const s = raw.toString().toLowerCase();
    if (s.includes("đang") || s.includes("dang")) return "cook";
    if (s.includes("phục vụ") || s.includes("phuc vu") || s.includes("served"))
      return "served";
    if (s.includes("huỷ") || s.includes("hủy") || s.includes("huy"))
      return "canceled";
    return "wait";
  };

  const filteredOrders = orders.filter((order) => {
    const orderIdMatch = `ĐH${order.id_don_hang.toString().padStart(3, "0")}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const tableNameMatch = getTableName(order.id_ban_an)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const paymentMatch =
      paymentFilter === "all" ||
      (paymentFilter === "paid" && order.trang_thai_thanh_toan > 0) ||
      (paymentFilter === "unpaid" && order.trang_thai_thanh_toan === 0);
    const ordStatus = normalizeOrderStatus(order.trang_thai_don_hang);
    const orderStatusMatch = orderFilter === "all" || orderFilter === ordStatus;
    return (orderIdMatch || tableNameMatch) && paymentMatch && orderStatusMatch;
  });

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const pageCount = Math.ceil(filteredOrders.length / itemsPerPage);

  // ===== Events =====
  const handleRowClick = (id: number) => navigate(`/admin/don-hang/${id}`);

  useEffect(() => {
    setCurrentPage(1);
  }, [paymentFilter, orderFilter, searchTerm]);

  const handleStatusChange = async (orderId: number, newStatus: number) => {
    try {
      const statusValue = newStatus === 1 ? "paid" : "unpaid";
      const response = await orderApi.capNhatTrangThaiThanhToan(
        orderId,
        statusValue,
        {
          updateCurrentOrderOnly: true,
        }
      );
      if (
        response.data &&
        (response.data.status === "success" || response.data.error === false)
      ) {
        const updatedOrders = orders.map((order) =>
          order.id_don_hang === orderId
            ? {
                ...order,
                trang_thai_thanh_toan: newStatus,
                ...(newStatus === 1 && { table_status: "trống" }),
              }
            : order
        );
        setOrders(updatedOrders);
        toast.success("Cập nhật trạng thái thanh toán thành công!");
        if (statusValue === "paid") {
          // Refresh tables theo trang hiện tại
          fetchTables(tablePage, tablePerPage);
        }
      } else {
        const errorMsg =
          response.data?.message || "Cập nhật trạng thái thanh toán thất bại!";
        toast.error(errorMsg);
      }
    } catch (error: any) {
      console.error("Error updating payment status:", error);
      const errorMsg =
        error.response?.data?.message ||
        "Cập nhật trạng thái thanh toán thất bại!";
      toast.error(errorMsg);
    }
  };

  const handleOrderStatusChange = async (
    orderId: number,
    newDisplayStatus: string
  ) => {
    const currentOrder = orders.find((o) => o.id_don_hang === orderId);
    const currentDisplay = normalizeDisplayStatus(
      currentOrder?.trang_thai_don_hang
    );
    if (!canTransition(currentDisplay, newDisplayStatus)) {
      if (
        newDisplayStatus === "Đã huỷ món" &&
        currentDisplay !== "Chờ chế biến"
      ) {
        toast.warning("Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'.");
      } else if (
        currentDisplay === "Đã phục vụ" ||
        currentDisplay === "Đã huỷ món"
      ) {
        toast.info("Trạng thái hiện tại là cuối cùng, không thể thay đổi.");
      } else {
        toast.warning("Không thể hạ trạng thái đơn.");
      }
      return;
    }
    try {
      const statusCode = getOrderStatusCode(newDisplayStatus);
      console.log(
        `Updating order ${orderId} display status: ${newDisplayStatus}, status code: ${statusCode}`
      );
      toast.info("Đang cập nhật trạng thái...", { autoClose: 1000 });

      const response = await orderApi.capNhatTrangThaiDon(
        orderId,
        newDisplayStatus
      );
      if (response.data && response.data.status === "success") {
        const updatedOrders = orders.map((order) =>
          order.id_don_hang === orderId
            ? { ...order, trang_thai_don_hang: newDisplayStatus }
            : order
        );
        setOrders(updatedOrders);
        toast.success("Cập nhật trạng thái đơn hàng thành công!");
        setTimeout(() => {
          fetchOrders();
        }, 500);
      } else {
        toast.error(response.data?.message || "Cập nhật trạng thái thất bại!");
      }
    } catch (error: any) {
      console.error("Error details:", error);
      let errorMessage = "Không thể cập nhật trạng thái đơn hàng";
      if (error.response?.data?.message)
        errorMessage = error.response.data.message;
      toast.error(errorMessage);
    }
  };

  const handleEdit = (orderId: number, event: React.MouseEvent) => {
    event.stopPropagation();
    navigate(`/admin/don-hang/${orderId}`);
  };

  // ===== Edit dialog state =====
  const [editOpen, setEditOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<
    (DonHang & { chi_tiet_don_hang?: OrderItem[] }) | null
  >(null);
  const [editOrderStatus, setEditOrderStatus] = useState<string>("");
  const [editPaymentStatus, setEditPaymentStatus] = useState<number>(0);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editItems, setEditItems] = useState<OrderItem[]>([]);

  const recalcTotals = (items: OrderItem[]) => {
    const tong = items.reduce(
      (s, it) => s + (Number(it.gia) || 0) * it.so_luong,
      0
    );
    setEditOrder((prev) => (prev ? { ...prev, tong_tien: tong } : prev));
  };

  const openEditDialog = async (order: DonHang) => {
    try {
      const detailRes = await orderApi.layChiTietDon(order.id_don_hang);
      const full: Order | undefined =
        detailRes.data?.data || (detailRes.data?.du_lieu as any);
      setEditOrder({ ...order, chi_tiet_don_hang: full?.chi_tiet_don_hang });
      setEditItems(
        full?.chi_tiet_don_hang
          ? full.chi_tiet_don_hang.map((it) => ({ ...it }))
          : []
      );
      setEditOrderStatus(order.trang_thai_don_hang || "Chờ chế biến");
      setEditPaymentStatus(order.trang_thai_thanh_toan || 0);
      setEditOpen(true);
    } catch (e) {
      toast.error("Không tải được chi tiết đơn");
    }
  };

  const handleSaveEdit = async () => {
    if (!editOrder) return;
    try {
      setSavingEdit(true);
      const promises: Promise<any>[] = [];

      if (editOrder.trang_thai_don_hang !== editOrderStatus) {
        promises.push(
          handleOrderStatusChange(editOrder.id_don_hang, editOrderStatus)
        );
      }
      if (editOrder.trang_thai_thanh_toan !== editPaymentStatus) {
        promises.push(
          handleStatusChange(editOrder.id_don_hang, editPaymentStatus)
        );
      }

      const changedItems = editItems.filter((it) => {
        const original = editOrder.chi_tiet_don_hang?.find(
          (o) =>
            (o.id_chi_tiet || o.id_chi_tiet_don) ===
            (it.id_chi_tiet || it.id_chi_tiet_don)
        );
        if (!original) return true;
        return (
          original.so_luong !== it.so_luong ||
          (original.ghi_chu || "") !== (it.ghi_chu || "")
        );
      });

      if (changedItems.length) {
        await orderApi.capNhatDon(editOrder.id_don_hang, {
          tong_tien: editOrder.tong_tien,
        });
      }

      if (promises.length) await Promise.all(promises);

      setOrders((prev) =>
        prev.map((o) =>
          o.id_don_hang === editOrder.id_don_hang
            ? {
                ...o,
                trang_thai_don_hang: editOrderStatus,
                trang_thai_thanh_toan: editPaymentStatus,
                tong_tien: editOrder.tong_tien,
              }
            : o
        )
      );

      toast.success("Đã lưu thay đổi đơn hàng");
      setEditOpen(false);
      setEditOrder(null);
      setEditItems([]);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCloseEdit = () => {
    if (savingEdit) return;
    setEditOpen(false);
    setEditOrder(null);
    setEditItems([]);
  };

  if (loading || loadingTables) {
    return (
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 bg-gray-50">
            <div className="flex justify-center items-center h-full">
              <div className="animate-pulse text-lg font-medium text-gray-500">
                Đang tải dữ liệu...
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 bg-gray-50">
            <div className="flex justify-center items-center h-full">
              <div className="text-center">
                <div className="text-red-500 text-lg font-medium mb-4">
                  {error}
                </div>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-[#DE6604] text-white rounded-lg hover:bg-[#c25603]"
                >
                  Thử lại
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ===== Render =====
  return (
    <>
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 bg-gray-50">
            <h1 className="text-xl font-bold text-gray-800 w-full md:w-auto">
              Quản lý đơn hàng
            </h1>

            {/* Filters */}
            <div className="mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 min-w-[220px] relative">
                  <TextField
                    placeholder="Tìm kiếm đơn hàng hoặc bàn..."
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>
                <FormControl size="small" sx={{ minWidth: 170 }}>
                  <InputLabel id="order-filter-label">
                    Trạng thái đơn
                  </InputLabel>
                  <Select
                    labelId="order-filter-label"
                    label="Trạng thái đơn"
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value as any)}
                  >
                    <MenuItem value="all">Tất cả</MenuItem>
                    <MenuItem value="wait">Chờ chế biến</MenuItem>
                    <MenuItem value="cook">Đang chế biến</MenuItem>
                    <MenuItem value="served">Đã phục vụ</MenuItem>
                    <MenuItem value="canceled">Đã huỷ</MenuItem>
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 170 }}>
                  <InputLabel id="payment-filter-label">Thanh toán</InputLabel>
                  <Select
                    labelId="payment-filter-label"
                    label="Thanh toán"
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value as any)}
                  >
                    <MenuItem value="all">Tất cả</MenuItem>
                    <MenuItem value="paid">Đã thanh toán</MenuItem>
                    <MenuItem value="unpaid">Chưa thanh toán</MenuItem>
                  </Select>
                </FormControl>

                <div className="w-full md:w-auto ml-auto flex items-center gap-3">
                  <div className="text-sm text-gray-500 whitespace-nowrap">
                    Hiển thị {filteredOrders.length} / {orders.length} đơn
                  </div>
                  <AddButton />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Tổng đơn hàng</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {totalOrdersCount}
                      </p>
                    </div>
                    <div className="bg-blue-100 p-3 rounded-full">
                      <ReceiptLongIcon sx={{ color: "#2563eb" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Đã thanh toán</p>
                      <p className="text-2xl font-bold text-green-600">
                        {completedOrders}
                      </p>
                    </div>
                    <div className="bg-green-100 p-3 rounded-full">
                      <PaymentIcon sx={{ color: "#16a34a" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Chưa thanh toán</p>
                      <p className="text-2xl font-bold text-red-600">
                        {pendingOrders}
                      </p>
                    </div>
                    <div className="bg-red-100 p-3 rounded-full">
                      <DateRangeIcon sx={{ color: "#dc2626" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Bàn có đơn</p>
                      <p className="text-2xl font-bold text-[#DE6604]">
                        {tables.filter((t) => (t as any).has_order).length}
                      </p>
                    </div>
                    <div className="bg-orange-100 p-3 rounded-full">
                      <AssessmentIcon sx={{ color: "#DE6604" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Đơn đã huỷ</p>
                      <p className="text-2xl font-bold text-red-600">
                        {canceledOrders}
                      </p>
                    </div>
                    <div className="bg-red-100 p-3 rounded-full">
                      <CancelIcon sx={{ color: "#dc2626" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                sx={{ borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              >
                <CardContent sx={{ p: 3 }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500">Tổng doanh thu</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {formatCurrency(totalRevenue)}
                      </p>
                    </div>
                    <div className="bg-purple-100 p-3 rounded-full">
                      <AssessmentIcon sx={{ color: "#9333ea" }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Orders Table */}
            <Paper
              elevation={0}
              sx={{
                borderRadius: 2,
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                overflow: "hidden",
                mb: 3,
              }}
            >
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <Box sx={{ maxWidth: "300px", mx: "auto", py: 6 }}>
                    <div className="text-gray-400 mb-4">
                      <ReceiptLongIcon style={{ fontSize: 60 }} />
                    </div>
                    <h3 className="text-lg font-medium mb-2">
                      Không tìm thấy đơn hàng
                    </h3>
                    <p className="text-gray-500">
                      Không có đơn hàng nào phù hợp với tiêu chí tìm kiếm. Vui
                      lòng thay đổi bộ lọc và thử lại.
                    </p>
                  </Box>
                </div>
              ) : (
                <div className="rounded-md overflow-hidden shadow-sm">
                  <table className="min-w-full text-left bg-white rounded-lg overflow-hidden">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                          STT
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                          Mã đơn hàng
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                          Bàn
                        </th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider">
                          Trạng thái bàn
                        </th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider">
                          VAT
                        </th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider">
                          Phí dịch vụ
                        </th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider">
                          Tổng tiền
                        </th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                          Thời gian
                        </th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider">
                          Trạng thái đơn
                        </th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider">
                          Trạng thái thanh toán
                        </th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider">
                          Hành động
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedOrders.map((order, index) => {
                        const paymentStatus = getPaymentStatus(
                          order.trang_thai_thanh_toan
                        );
                        const actualIndex =
                          (currentPage - 1) * itemsPerPage + index + 1;
                        const tableStatus = layTrangThaiBan(order.id_ban_an);

                        return (
                          <tr
                            key={order.id_don_hang}
                            className="hover:bg-gray-50 border-b border-gray-200 transition-colors cursor-pointer"
                            onClick={() => handleRowClick(order.id_don_hang)}
                          >
                            <td className="px-4 py-4 text-gray-600">
                              {actualIndex}
                            </td>
                            <td className="px-4 py-4">
                              <span className="font-semibold text-gray-800">
                                DH
                                {order.id_don_hang.toString().padStart(2, "0")}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-gray-800">
                              {getTableName(order.id_ban_an)}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <Chip
                                label={tableStatus}
                                color={
                                  tableStatus === "trống"
                                    ? "success"
                                    : tableStatus === "Không xác định"
                                    ? "default"
                                    : "warning"
                                }
                                size="small"
                                sx={{
                                  fontWeight: 500,
                                  minWidth: "100px",
                                  ...(tableStatus === "Không xác định"
                                    ? { bgcolor: "#e0e0e0" }
                                    : {}),
                                }}
                              />
                            </td>
                            <td className="px-4 py-4 text-right text-gray-800">
                              {formatCurrency(order.vat)}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-800">
                              {formatCurrency(order.phi_dich_vu)}
                            </td>
                            <td className="px-4 py-4 text-right font-medium">
                              {formatCurrency(order.tong_tien)}
                            </td>
                            <td className="px-4 py-4 text-gray-800">
                              {new Date(order.ngay_tao).toLocaleString(
                                "vi-VN",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </td>
                            <td className="px-4 py-4 text-center">
                              {(() => {
                                let v = (
                                  order.trang_thai_don_hang || ""
                                ).toString();
                                if (["1", "3", "4", "5"].includes(v)) {
                                  v =
                                    v === "1"
                                      ? "Chờ chế biến"
                                      : v === "3"
                                      ? "Đang chế biến"
                                      : v === "4"
                                      ? "Đã phục vụ"
                                      : v === "5"
                                      ? "Đã huỷ món"
                                      : v;
                                }
                                const lower = v.toLowerCase();
                                const isCanceled =
                                  lower.includes("huỷ") ||
                                  lower.includes("hủy") ||
                                  lower.includes("huy");
                                const isWaiting = v === "Chờ chế biến";
                                const display = isCanceled ? "Đã huỷ món" : v;
                                return (
                                  <Chip
                                    label={display}
                                    color={
                                      display === "Đã phục vụ"
                                        ? "success"
                                        : display === "Đang chế biến"
                                        ? "warning"
                                        : isCanceled
                                        ? "error"
                                        : "info"
                                    }
                                    sx={{
                                      fontWeight: 500,
                                      minWidth: "120px",
                                      bgcolor: isWaiting
                                        ? "#3b82f6"
                                        : isCanceled
                                        ? "#dc2626"
                                        : undefined,
                                      color:
                                        isWaiting || isCanceled
                                          ? "white"
                                          : undefined,
                                    }}
                                    size="small"
                                  />
                                );
                              })()}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <Chip
                                label={
                                  order.trang_thai_thanh_toan === 1
                                    ? "Đã thanh toán"
                                    : "Chưa thanh toán"
                                }
                                color={
                                  order.trang_thai_thanh_toan === 1
                                    ? "success"
                                    : "error"
                                }
                                sx={{ fontWeight: 500, minWidth: "120px" }}
                                size="small"
                              />
                            </td>
                            <td
                              className="px-4 py-4 text-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEditDialog(order);
                                  }}
                                  title="Chỉnh sửa nhanh"
                                  className="w-8 h-8 flex items-center justify-center bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                  >
                                    <path
                                      d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61z"
                                      fill="#1d4ed8"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Paper>

            {/* Orders Pagination */}
            {filteredOrders.length > 0 && (
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Hiển thị {(currentPage - 1) * itemsPerPage + 1} đến{" "}
                  {Math.min(currentPage * itemsPerPage, filteredOrders.length)}{" "}
                  của {filteredOrders.length} đơn hàng
                </p>

                <div className="flex gap-2 items-center">
                  <IconButton
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    size="small"
                    sx={{ border: "1px solid #e2e8f0" }}
                  >
                    <NavigateBeforeIcon fontSize="small" />
                  </IconButton>

                  {Array.from({ length: pageCount }, (_, i) => i + 1).map(
                    (page) => (
                      <Button
                        key={page}
                        variant={
                          currentPage === page ? "contained" : "outlined"
                        }
                        size="small"
                        onClick={() => setCurrentPage(page)}
                        sx={{
                          minWidth: "36px",
                          height: "36px",
                          p: 0,
                          backgroundColor:
                            currentPage === page ? "#DE6604" : "white",
                          borderColor:
                            currentPage === page ? "#DE6604" : "#e2e8f0",
                          color: currentPage === page ? "white" : "#64748b",
                          "&:hover": {
                            backgroundColor:
                              currentPage === page
                                ? "#c25603"
                                : "rgba(222, 102, 4, 0.04)",
                            borderColor:
                              currentPage === page ? "#c25603" : "#DE6604",
                          },
                        }}
                      >
                        {page}
                      </Button>
                    )
                  )}

                  <IconButton
                    disabled={currentPage === pageCount}
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, pageCount))
                    }
                    size="small"
                    sx={{ border: "1px solid #e2e8f0" }}
                  >
                    <NavigateNextIcon fontSize="small" />
                  </IconButton>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Edit Order Dialog */}
      <Dialog open={editOpen} onClose={handleCloseEdit} fullWidth maxWidth="md">
        <DialogTitle>Chỉnh sửa đơn hàng</DialogTitle>
        <DialogContent dividers>
          {editOrder ? (
            <Stack spacing={3} mt={1}>
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Mã đơn"
                  value={`DH${(editOrder?.id_don_hang ?? 0)
                    .toString()
                    .padStart(2, "0")}`}
                  size="small"
                  disabled
                  fullWidth
                />
                <TextField
                  label="Bàn"
                  value={editOrder ? getTableName(editOrder.id_ban_an) : ""}
                  size="small"
                  disabled
                  fullWidth
                />
              </div>

              <FormControl size="small" fullWidth>
                <InputLabel id="edit-order-status-label">
                  Trạng thái đơn
                </InputLabel>
                <Select
                  labelId="edit-order-status-label"
                  label="Trạng thái đơn"
                  value={editOrderStatus}
                  onChange={(e) => {
                    const target = e.target.value as string;
                    const currentDisplay = normalizeDisplayStatus(
                      editOrder?.trang_thai_don_hang
                    );
                    if (!canTransition(currentDisplay, target)) {
                      if (
                        target === "Đã huỷ món" &&
                        currentDisplay !== "Chờ chế biến"
                      ) {
                        toast.warning(
                          "Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'."
                        );
                      } else if (
                        currentDisplay === "Đã phục vụ" ||
                        currentDisplay === "Đã huỷ món"
                      ) {
                        toast.info(
                          "Trạng thái hiện tại là cuối cùng, không thể thay đổi."
                        );
                      } else {
                        toast.warning("Không thể hạ trạng thái đơn.");
                      }
                      return;
                    }
                    setEditOrderStatus(target);
                  }}
                >
                  <MenuItem
                    value="Chờ chế biến"
                    disabled={["Đã phục vụ", "Đã huỷ món"].includes(
                      normalizeDisplayStatus(editOrder?.trang_thai_don_hang)
                    )}
                  >
                    Chờ chế biến
                  </MenuItem>
                  <MenuItem
                    value="Đang chế biến"
                    disabled={["Đã phục vụ", "Đã huỷ món"].includes(
                      normalizeDisplayStatus(editOrder?.trang_thai_don_hang)
                    )}
                  >
                    Đang chế biến
                  </MenuItem>
                  <MenuItem
                    value="Đã phục vụ"
                    disabled={["Đã phục vụ", "Đã huỷ món"].includes(
                      normalizeDisplayStatus(editOrder?.trang_thai_don_hang)
                    )}
                  >
                    Đã phục vụ
                  </MenuItem>
                  <MenuItem
                    value="Đã huỷ món"
                    disabled={
                      normalizeDisplayStatus(editOrder?.trang_thai_don_hang) !==
                      "Chờ chế biến"
                    }
                  >
                    Đã huỷ món
                  </MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel id="edit-payment-status-label">
                  Trạng thái thanh toán
                </InputLabel>
                <Select
                  labelId="edit-payment-status-label"
                  label="Trạng thái thanh toán"
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(Number(e.target.value))}
                >
                  <MenuItem value={1}>Đã thanh toán</MenuItem>
                  <MenuItem value={0}>Chưa thanh toán</MenuItem>
                </Select>
              </FormControl>

              <div>
                <h4 className="font-semibold text-sm mb-2">Món trong đơn</h4>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {editItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-start border rounded-md p-2"
                    >
                      <div className="col-span-4 text-sm font-medium">
                        {item.ten_mon_an || item.mon_an?.ten_mon_an}
                      </div>
                      <div className="col-span-2">
                        <TextField
                          label="SL"
                          type="number"
                          size="small"
                          value={item.so_luong}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value));
                            setEditItems((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], so_luong: val };
                              recalcTotals(copy);
                              return copy;
                            });
                          }}
                          inputProps={{ min: 1 }}
                        />
                      </div>
                      <div className="col-span-2 text-right text-sm font-semibold pt-2">
                        {new Intl.NumberFormat("vi-VN").format(
                          Number(item.gia) * item.so_luong
                        )}
                      </div>
                      <div className="col-span-4">
                        <TextField
                          label="Ghi chú"
                          size="small"
                          value={item.ghi_chu || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditItems((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], ghi_chu: val };
                              return copy;
                            });
                          }}
                          fullWidth
                        />
                      </div>
                    </div>
                  ))}
                  {editItems.length === 0 && (
                    <div className="text-xs text-gray-500">Không có món.</div>
                  )}
                </div>
                <div className="flex justify-between items-center mt-3 text-sm font-medium">
                  <span>Tổng tạm tính:</span>
                  <span>
                    {new Intl.NumberFormat("vi-VN").format(editOrder.tong_tien)}{" "}
                    đ
                  </span>
                </div>
              </div>
            </Stack>
          ) : (
            <div className="py-6 text-gray-500 text-sm">Không có dữ liệu.</div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEdit} disabled={savingEdit}>
            Hủy
          </Button>
          <Button
            onClick={handleSaveEdit}
            variant="contained"
            disabled={savingEdit || !editOrder}
            sx={{ bgcolor: "#DE6604", "&:hover": { bgcolor: "#c25603" } }}
          >
            {savingEdit ? "Đang lưu..." : "Lưu"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
