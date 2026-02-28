import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import orderApi from "../../../api/don-hang-api";
import maQrApi from "../../../api/ma-qr-api";
import { useAuth } from "../../../contexts/AuthProvider";

interface ThanhToanHopThoaiProps {
  onClose: () => void;
  tableName: string;
  orderDetail: any; // object chi tiết đơn hàng
  onPaySuccess?: () => void;
  onRefresh?: () => void; // Thêm callback để refresh
}

const ThanhToanHopThoai = ({
  onClose,
  tableName,
  orderDetail,
  onPaySuccess,
  onRefresh,
}: ThanhToanHopThoaiProps) => {
  const [loading, setLoading] = useState(false);

  // Lấy danh sách món ăn từ orderDetail
  const items =
    orderDetail?.chi_tiet_don_hangs ||
    orderDetail?.chi_tiet_don_hang ||
    orderDetail?.chiTietDonHangs ||
    orderDetail?.chi_tiet_mons ||
    orderDetail?.items ||
    [];
  // Tính toán tạm tính, phí phục vụ, VAT, tổng cộng
  const tamTinh = items.reduce(
    (sum: number, item: any) => sum + parseFloat(item.gia) * item.so_luong,
    0
  );
  const service = Math.round(tamTinh * 0.05);
  const vat = Math.round(tamTinh * 0.1);
  const tongCong = tamTinh + service + vat; // Tổng tiền cần thanh toán

  // State số tiền khách đưa
  const [khachDua, setKhachDua] = useState<string>("");
  const khachDuaNumber = Number(khachDua) || 0; // Chuyển đổi số tiền khách đưa sang số

  // Tiền thối hiển thị cho khách: làm tròn xuống 1000
  const tienThoiHienThi = Math.floor((khachDuaNumber - tongCong) / 1000) * 1000;

  // State phương thức thanh toán
  const [paymentMethod, setPaymentMethod] = useState<string>("Tiền mặt"); // Mặc định là Tiền mặt
  const [confirmedReceived, setConfirmedReceived] = useState<boolean>(false);
  const [openChuyenBanHopThoai, setOpenChuyenBanHopThoai] =
    useState<boolean>(false);
  const [openCardModal, setOpenCardModal] = useState<boolean>(false);
  const [confirmedCard, setConfirmedCard] = useState<boolean>(false);
  const [cardRef, setCardRef] = useState<string>("");
  const [cardLast4, setCardLast4] = useState<string>("");
  const [cardScheme, setCardScheme] = useState<string>("");
  const [posProcessing, setPosProcessing] = useState<boolean>(false);
  const [posStatus, setPosStatus] = useState<string>("");
  const [manualCardEntry, setManualCardEntry] = useState<boolean>(false);

  // State để lưu thời gian thực
  const [currentTime, setCurrentTime] = useState(new Date());

  // Cập nhật thời gian thực mỗi giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const dateStr = currentTime.toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });

  // State cho QR code thanh toán
  const [qrCodeData, setQrCodeData] = useState<any>(null);
  const [loadingQR, setLoadingQR] = useState(false);
  const [selectedBank, setSelectedBank] = useState("VCB");
  const [supportedBanks, setSupportedBanks] = useState<any[]>([]);

  // Cấu hình ngân hàng mặc định
  const bankId = selectedBank;
  const accountNo = "0123456789"; // Thay đổi thành số tài khoản thực của bạn
  const accountName = "CONG TY ABC"; // Thay đổi thành tên chủ tài khoản thực
  const transferInfo = `DH${orderDetail?.id_don_hang || ""}`; // nội dung CK
  const amountToPay = Math.max(0, Math.round(tongCong));

  // Tạo QR code thanh toán động
  const taoQRThanhToan = async () => {
    if (!orderDetail?.id_don_hang) return;

    setLoadingQR(true);
    try {
      const response = await maQrApi.taoQRThanhToan({
        amount: amountToPay,
        order_id: orderDetail.id_don_hang.toString(),
        bank_id: selectedBank,
        account_no: accountNo,
        account_name: accountName,
      });

      if (response.data.status === "success") {
        setQrCodeData(response.data.data);
        toast.success("Đã tạo QR code thanh toán");
      }
    } catch (error) {
      console.error("Lỗi tạo QR code:", error);
      toast.error("Không thể tạo QR code thanh toán");
    } finally {
      setLoadingQR(false);
    }
  };

  // Lấy danh sách ngân hàng hỗ trợ
  const loadSupportedBanks = async () => {
    try {
      const response = await maQrApi.layDanhSachNganHang();
      if (response.data.status === "success") {
        setSupportedBanks(response.data.data);
      }
    } catch (error) {
      console.error("Lỗi lấy danh sách ngân hàng:", error);
    }
  };

  // Tạo QR URL với thông tin đầy đủ cho VietQR
  const generateVietQRUrl = () => {
    if (qrCodeData) {
      return qrCodeData.qr_url;
    }

    const baseUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png`;
    const params = new URLSearchParams({
      amount: amountToPay.toString(),
      addInfo: transferInfo,
      acqId: bankId,
      accountNo: accountNo,
      accountName: accountName,
      format: "compact2",
      template: "compact2",
    });
    return `${baseUrl}?${params.toString()}`;
  };

  const qrUrl = generateVietQRUrl();

  // Load danh sách ngân hàng khi component mount
  useEffect(() => {
    loadSupportedBanks();
  }, []);

  // Tạo QR code khi chọn phương thức chuyển khoản
  useEffect(() => {
    if (paymentMethod === "Chuyển khoản" && orderDetail?.id_don_hang) {
      taoQRThanhToan();
    }
  }, [paymentMethod, selectedBank, amountToPay]);

  const copy = (text: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => toast.success("Đã sao chép"))
        .catch(() => toast.error("Không thể sao chép"));
    }
  };

  // ECR Local API integration for card-present (POS)
  const posSale = async () => {
    try {
      setPosProcessing(true);
      setPosStatus("Đang yêu cầu POS xử lý...");
      const res = await fetch("http://127.0.0.1:9515/pos/sale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountToPay,
          currency: "VND",
          orderId: orderDetail?.id_don_hang,
          invoiceNo: `DH${orderDetail?.id_don_hang || ""}`,
          timeout: 120,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPosStatus(data?.message || "Lỗi gọi POS");
        setPosProcessing(false);
        return;
      }
      if (data.status === "approved") {
        setCardRef(data.rrn || data.authCode || "");
        setCardLast4(data.last4 || "");
        setCardScheme(data.scheme || "");
        setConfirmedCard(true);
        setOpenCardModal(false);
        toast.success("POS: Giao dịch thẻ thành công");
      } else if (data.status === "declined") {
        setPosStatus(data.message || "Giao dịch bị từ chối");
      } else {
        setPosStatus(data.message || "Không xác định");
      }
    } catch (e: any) {
      setPosStatus("Không thể kết nối POS (Local API)");
    } finally {
      setPosProcessing(false);
    }
  };

  const posCancel = async () => {
    try {
      await fetch("http://127.0.0.1:9515/pos/cancel", { method: "POST" });
      setPosStatus("Đã gửi yêu cầu hủy giao dịch");
    } catch (e) {
      setPosStatus("Không thể hủy giao dịch");
    } finally {
      setPosProcessing(false);
    }
  };

  // Lấy thông tin người dùng (thu ngân) và nhân viên tạo order (nếu có)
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

  // Hàm định dạng tiền tệ
  const formatCurrency = (val: number) => val.toLocaleString("vi-VN") + "₫";

  // Thêm tính năng: Đóng modal khi bấm phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(); // Nếu bấm ESC thì đóng modal
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Hàm xử lý thanh toán
  const handlePayment = async () => {
    // Kiểm tra có đơn hàng không
    if (!orderDetail?.id_don_hang) {
      toast.error("Không tìm thấy đơn hàng để thanh toán!");
      return;
    }
    // Kiểm tra khách đưa đủ tiền chưa
    if (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong) {
      toast.error("Khách đưa chưa đủ tiền!");
      return;
    }
    if (paymentMethod === "Chuyển khoản" && !confirmedReceived) {
      toast.error("Vui lòng xác nhận đã nhận tiền chuyển khoản!");
      return;
    }
    if (paymentMethod === "Thẻ" && !confirmedCard) {
      toast.error("Vui lòng xác nhận đã quẹt thẻ thành công!");
      return;
    }

    setLoading(true);
    try {
      await orderApi.capNhatTrangThaiThanhToan(
        orderDetail.id_don_hang,
        "paid",
        {
          payment_method: paymentMethod,
          amount_received: khachDuaNumber,
          change_amount: tienThoiHienThi > 0 ? tienThoiHienThi : 0,
        }
      );
      toast.success("Thanh toán thành công!");
      // Gọi refresh sơ đồ bàn nếu có, sau đó mở modal in
      if (onPaySuccess) onPaySuccess();
      if (onRefresh) onRefresh();
      onClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Thanh toán thất bại!");
    } finally {
      setLoading(false);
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
        className="bg-white rounded shadow-lg p-6 w-[1100px] max-w-full"
      >
        {/* Header thông tin nhà hàng, bàn, nhân viên, thời gian */}
        <div className="flex justify-between bg-[#DE6604] text-white px-4 py-2 rounded">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full border border-orange-400 shadow">
              <img
                src="/logo.jpg"
                alt="logo"
                className="h-10 w-10 rounded-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-wide drop-shadow-sm">
                Restaurant Luxury
              </span>
              <span className="text-xs text-white/80 italic">
                Fine Dining &amp; Experience
              </span>
            </div>
          </div>
          <div className="text-sm text-right space-y-0.5">
            <div>
              Số bàn: <b>{tableName}</b>
            </div>
            {orderStaffName && (
              <div>
                NV order: <b>{orderStaffName}</b>
              </div>
            )}
            <div>
              Thu ngân: <b>{cashierName}</b>
            </div>
            <div>
              Thời gian: <b>{dateStr}</b>
            </div>
          </div>
        </div>

        {/* Nội dung: bảng món ăn và thông tin thanh toán */}
        <div className="flex gap-6 mt-4">
          {/* Bảng món ăn */}
          <div className="flex-1 border rounded p-3 overflow-y-auto max-h-[400px]">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="text-left p-1">#</th>
                  <th className="text-left p-1">Tên món</th>
                  <th className="text-center p-1">SL</th>
                  <th className="text-right p-1">Đơn giá</th>
                  <th className="text-right p-1">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {/* Render từng món ăn */}
                {items.map((item: any, idx: number) => (
                  <tr key={idx} className="border-t">
                    <td className="p-1">{idx + 1}</td>
                    <td className="p-1">
                      {item.ten_mon_an || item.ten_mon || item.name}
                    </td>
                    <td className="p-1 text-center">
                      {item.so_luong || item.qty}
                    </td>
                    <td className="p-1 text-right">
                      {formatCurrency(item.gia || item.price)}
                    </td>
                    <td className="p-1 text-right">
                      {formatCurrency(
                        (item.gia || item.price) * (item.so_luong || item.qty)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Thông tin thanh toán */}
          <div className="w-80 text-sm space-y-2 rounded p-3 bg-gray-50">
            <div className="flex justify-between">
              <span>Tạm tính:</span>
              <b>{formatCurrency(tamTinh)}</b>
            </div>
            <div className="flex justify-between">
              <span>Phí phục vụ (5%):</span>
              <b>{formatCurrency(service)}</b>
            </div>
            <div className="flex justify-between">
              <span>VAT (10%):</span>
              <b>{formatCurrency(vat)}</b>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold text-base">
              <span>Tổng cộng:</span>
              <span>{formatCurrency(tongCong)}</span>
            </div>

            {/* Nhập số tiền khách đưa (chỉ cho Tiền mặt) */}
            {paymentMethod === "Tiền mặt" && (
              <>
                <div>
                  <label className="block mt-2">Khách đưa:</label>
                  <input
                    type="number"
                    value={khachDua}
                    onChange={(e) => setKhachDua(e.target.value)}
                    className="border rounded w-full px-2 py-1"
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span>Tiền thừa:</span>
                  <b>
                    {tienThoiHienThi > 0 ? tienThoiHienThi.toLocaleString() : 0}{" "}
                    đ
                  </b>
                </div>
              </>
            )}

            {/* Chọn phương thức thanh toán */}
            <div className="mt-3">
              <div className="font-medium">Phương thức thanh toán:</div>
              <div className="space-y-1 mt-1">
                {/* Các radio button chọn phương thức thanh toán */}
                <label>
                  <input
                    type="radio"
                    name="method"
                    value="Tiền mặt"
                    checked={paymentMethod === "Tiền mặt"}
                    onChange={() => {
                      setPaymentMethod("Tiền mặt");
                      setConfirmedReceived(false);
                      setOpenChuyenBanHopThoai(false);
                      setOpenCardModal(false);
                      setConfirmedCard(false);
                    }}
                  />{" "}
                  Tiền mặt
                </label>
                <br />
                <label>
                  <input
                    type="radio"
                    name="method"
                    value="Thẻ"
                    checked={paymentMethod === "Thẻ"}
                    onChange={() => {
                      setPaymentMethod("Thẻ");
                      setConfirmedReceived(false);
                      setOpenChuyenBanHopThoai(false);
                      setOpenCardModal(true);
                      setConfirmedCard(false);
                    }}
                  />{" "}
                  Thẻ
                </label>
                <br />
                <label>
                  <input
                    type="radio"
                    name="method"
                    value="Chuyển khoản"
                    checked={paymentMethod === "Chuyển khoản"}
                    onChange={() => {
                      setPaymentMethod("Chuyển khoản");
                      setConfirmedReceived(false);
                      setOpenChuyenBanHopThoai(true);
                      setOpenCardModal(false);
                      setConfirmedCard(false);
                    }}
                  />{" "}
                  Chuyển khoản
                </label>
              </div>
            </div>

            {paymentMethod === "Chuyển khoản" && openChuyenBanHopThoai && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]"
              >
                <motion.div
                  onClick={(e) => e.stopPropagation()}
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="bg-white rounded-xl shadow-2xl w-[520px] max-w-full border border-gray-200 overflow-hidden"
                >
                  <div className="px-5 py-4 bg-[#DE6604] text-white flex items-center justify-between">
                    <div className="font-bold tracking-wide">
                      Chuyển khoản VietQR
                    </div>
                    <button
                      className="text-white/90 hover:text-white"
                      onClick={() => setOpenChuyenBanHopThoai(false)}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-5">
                    {/* Chọn ngân hàng */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium mb-2">
                        Chọn ngân hàng:
                      </label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full border rounded px-3 py-2 text-sm"
                        disabled={loadingQR}
                      >
                        {supportedBanks.map((bank) => (
                          <option key={bank.id} value={bank.id}>
                            {bank.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span>Ngân hàng:</span>
                        <span className="font-semibold">{bankId}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Chủ TK:</span>
                        <span className="font-semibold">{accountName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Số TK:</span>
                        <span className="font-semibold">{accountNo}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Số tiền:</span>
                        <span className="font-bold text-[#DE6604]">
                          {amountToPay.toLocaleString("vi-VN")}₫
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span>Nội dung:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{transferInfo}</span>
                          <button
                            type="button"
                            onClick={() => copy(transferInfo)}
                            className="px-2 py-0.5 text-xs border rounded hover:bg-gray-50"
                          >
                            Sao chép
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* QR Code */}
                    <div className="mt-4 flex items-center justify-center">
                      {loadingQR ? (
                        <div className="h-48 w-48 flex items-center justify-center border rounded bg-gray-50">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#DE6604] mx-auto mb-2"></div>
                            <span className="text-sm text-gray-600">
                              Đang tạo QR code...
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <img
                            src={qrUrl}
                            alt="VietQR"
                            className="h-48 w-48 object-contain border rounded mx-auto"
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Quét mã QR bằng ứng dụng ngân hàng để thanh toán
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Thông tin bổ sung */}
                    {qrCodeData && (
                      <div className="mt-3 p-3 bg-blue-50 rounded text-xs">
                        <div className="font-medium text-blue-800 mb-1">
                          Hướng dẫn thanh toán:
                        </div>
                        <ul className="text-blue-700 space-y-1">
                          <li>• Mở ứng dụng ngân hàng trên điện thoại</li>
                          <li>• Chọn tính năng "Quét mã QR"</li>
                          <li>• Quét mã QR bên trên</li>
                          <li>• Kiểm tra thông tin và xác nhận thanh toán</li>
                          <li>
                            • Số tiền sẽ được tự động điền:{" "}
                            <strong>
                              {amountToPay.toLocaleString("vi-VN")}₫
                            </strong>
                          </li>
                        </ul>
                      </div>
                    )}

                    <label className="mt-4 flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={confirmedReceived}
                        onChange={(e) => setConfirmedReceived(e.target.checked)}
                      />
                      Tôi xác nhận đã nhận đủ tiền chuyển khoản theo thông tin
                      trên
                    </label>
                    <div className="mt-5 flex justify-end gap-2">
                      <button
                        onClick={() => setOpenChuyenBanHopThoai(false)}
                        className="px-4 py-2 rounded border hover:bg-gray-50"
                      >
                        Đóng
                      </button>
                      <button
                        onClick={() => {
                          setConfirmedReceived(true);
                          setOpenChuyenBanHopThoai(false);
                          toast.success("Đã xác nhận nhận tiền chuyển khoản");
                        }}
                        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                      >
                        Đã nhận tiền
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {paymentMethod === "Thẻ" && openCardModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60]"
              >
                <motion.div
                  onClick={(e) => e.stopPropagation()}
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                  className="bg-white rounded-xl shadow-2xl w-[520px] max-w-full border border-gray-200 overflow-hidden"
                >
                  <div className="px-5 py-4 bg-[#DE6604] text-white flex items-center justify-between">
                    <div className="font-bold tracking-wide">
                      Thanh toán thẻ
                    </div>
                    <button
                      className="text-white/90 hover:text-white"
                      onClick={() => setOpenCardModal(false)}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-1 gap-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span>Số tiền:</span>
                        <span className="font-bold text-[#DE6604]">
                          {amountToPay.toLocaleString("vi-VN")}₫
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <label className="min-w-[120px]">Mã giao dịch:</label>
                        <input
                          type="text"
                          value={cardRef}
                          onChange={(e) => setCardRef(e.target.value)}
                          placeholder="Ref/Approval code"
                          className="flex-1 border rounded px-2 py-1 disabled:bg-gray-100"
                          readOnly={!manualCardEntry}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <label className="min-w-[120px]">4 số cuối thẻ:</label>
                        <input
                          type="text"
                          value={cardLast4}
                          onChange={(e) =>
                            setCardLast4(
                              e.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          placeholder="1234"
                          className="flex-1 border rounded px-2 py-1 disabled:bg-gray-100"
                          readOnly={!manualCardEntry}
                        />
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-gray-600">
                      {cardScheme && (
                        <div>
                          Thương hiệu thẻ: <b>{cardScheme}</b>
                        </div>
                      )}
                      {posStatus && (
                        <div className="mt-1 text-[13px] text-gray-700">
                          Trạng thái POS: {posStatus}
                        </div>
                      )}
                    </div>
                    <div className="mt-5 flex flex-wrap justify-end gap-2">
                      <button
                        onClick={() => setOpenCardModal(false)}
                        className="px-4 py-2 rounded border hover:bg-gray-50"
                        disabled={posProcessing}
                      >
                        Đóng
                      </button>
                      <button
                        onClick={() => setManualCardEntry((v) => !v)}
                        className="px-4 py-2 rounded border hover:bg-gray-50"
                        disabled={posProcessing}
                      >
                        {manualCardEntry ? "Tắt nhập tay" : "Nhập tay"}
                      </button>
                      <button
                        onClick={posSale}
                        className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                        disabled={posProcessing}
                      >
                        {posProcessing
                          ? "Đang quẹt..."
                          : "Quẹt thẻ (kết nối POS)"}
                      </button>
                      <button
                        onClick={posCancel}
                        className="px-4 py-2 rounded bg-yellow-500 hover:bg-yellow-600 text-white disabled:opacity-50"
                        disabled={!posProcessing}
                      >
                        Hủy giao dịch
                      </button>
                      <button
                        onClick={() => {
                          if (!cardRef) {
                            toast.error("Vui lòng nhập mã giao dịch");
                            return;
                          }
                          setConfirmedCard(true);
                          setOpenCardModal(false);
                          toast.success("Đã xác nhận quẹt thẻ");
                        }}
                        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                        disabled={posProcessing}
                      >
                        Xác nhận
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Buttons xác nhận và quay lại */}
        <div className="flex justify-end mt-6 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded border hover:bg-gray-100"
            disabled={loading}
          >
            Quay lại
          </button>
          {/* Nút thanh toán: sửa điều kiện disabled cho phù hợp */}
          <button
            onClick={handlePayment}
            disabled={
              loading ||
              (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong)
            }
            className={`px-6 py-2 rounded font-semibold transition-colors
              ${
                loading ||
                (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong)
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 text-white shadow-md"
              }`}
          >
            {loading ? "Đang xử lý..." : "Thanh toán"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ThanhToanHopThoai;
