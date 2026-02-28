import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { layMonAnTheoId } from "../../api/mon-an-api";
import ThemMon from "../../components/khachhang/them-mon";
import { ls, TTLs } from "@/api/dang-nhap-api";

interface MonAn {
  id_mon_an: number;
  ten_mon_an: string;
  gia: string;
  mo_ta?: string;
  url_hinh?: string;
  ten_danh_muc?: string;
  kha_dung?: number | boolean;
}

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

const ChiTietMonAn = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [monAn, setMonAn] = useState<MonAn | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);

  // Lấy badge giỏ hàng giống MenuScreen
  const soLuongGioHang = (() => {
    const raw =
      ls.get<GioHangItem[]>("gioHang") ??
      JSON.parse(localStorage.getItem("gioHang") || "[]");
    return Array.isArray(raw) ? raw.length : 0;
  })();

  useEffect(() => {
    const loadMonAn = async () => {
      if (!id || isNaN(Number(id))) {
        setError("ID không hợp lệ");
        setLoading(false);
        return;
      }
      try {
        const res = await layMonAnTheoId(Number(id)); // gọi API lấy món ăn theo ID
        // Chuẩn hoá dữ liệu trả về về đúng schema dùng chung
        if (res?.trang_thai === "success" && res?.du_lieu) {
          const d = res.du_lieu;
          const mapped: MonAn = {
            id_mon_an: d.id_mon_an ?? d.id ?? Number(id),
            ten_mon_an: d.ten_mon_an,
            gia: String(d.gia ?? "0"),
            mo_ta: d.mo_ta,
            url_hinh: d.url_hinh ?? d.duong_dan_hinh,
            ten_danh_muc: d.ten_danh_muc,
            kha_dung: d.kha_dung,
          };
          setMonAn(mapped);
        } else {
          setError("Không tìm thấy món ăn");
        }
      } catch (err) {
        console.error(err);
        setError("Lỗi khi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };
    loadMonAn();
  }, [id]);

  const buildImageUrl = (src?: string) => {
    if (!src) return "/no-image.png";
    const cleanedPath = src.split("Image")[0].trim();
    if (src.startsWith("http")) return cleanedPath || "/no-image.png";
    return `http://localhost:8000${cleanedPath || ""}` || "/no-image.png";
  };

  const isAvailable = monAn?.kha_dung === 1 || monAn?.kha_dung === true;

  if (loading) return <div className="p-4">Đang tải dữ liệu...</div>;
  if (error) return <div className="p-4 text-red-600">{error}</div>;
  if (!monAn)
    return <div className="p-4 text-gray-500">Không có dữ liệu món ăn.</div>;

  const imageUrl = buildImageUrl(monAn.url_hinh);

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header nhỏ giữ search params + badge */}
      <div className="sticky top-0 z-20 grid grid-cols-3 items-center h-14 px-3 bg-white/80 backdrop-blur shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="justify-self-start px-3 py-2 rounded hover:bg-gray-100"
        >
          ← Quay lại
        </button>

        <div className="justify-self-center text-center">
          <h1 className="text-base font-semibold">CHI TIẾT MÓN</h1>
        </div>

        <div className="justify-self-end flex items-center gap-1">
          <Link
            to={{ pathname: "/khachhang/don-hang", search: location.search }}
            aria-label="Đơn hàng"
          >
            <div className="p-2 rounded-full hover:bg-gray-100 transition">
              <ReceiptLongIcon className="text-2xl text-gray-700" />
            </div>
          </Link>

          <Link
            to={{ pathname: "/khachhang/gio-hang", search: location.search }}
            aria-label="Giỏ hàng"
            className="relative"
          >
            <div className="p-2 rounded-full hover:bg-gray-100 transition">
              <ShoppingCartIcon className="text-2xl text-gray-700" />
            </div>
            {soLuongGioHang > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full text-[10px] font-bold bg-orange-600 text-white flex items-center justify-center">
                {soLuongGioHang > 99 ? "99+" : soLuongGioHang}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Breadcrumb giữ search params */}
      <div className="px-4 text-orange-600 text-sm mt-3">
        <Link
          to={{ pathname: "/khachhang/mon-an", search: location.search }}
          className="hover:underline"
        >
          Menu
        </Link>{" "}
        {">"} <span className="font-bold">{monAn.ten_mon_an}</span>
      </div>

      {/* Tiêu đề */}
      <h2 className="text-center text-xl font-bold mt-4">Chi tiết món ăn</h2>

      {/* Nội dung */}
      <div className="m-4 bg-white shadow-md rounded-lg overflow-hidden">
        <div className="relative">
          {!isAvailable && (
            <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
              Hết món
            </span>
          )}
          <img
            src={imageUrl}
            alt={monAn.ten_mon_an}
            className="w-full h-64 object-cover"
            onError={(e) => {
              if (
                !(e.currentTarget as HTMLImageElement).src.endsWith(
                  "/no-image.png"
                )
              )
                (e.currentTarget as HTMLImageElement).src = "/no-image.png";
            }}
            draggable={false}
          />
        </div>

        <div className="p-4">
          <h3 className="text-2xl font-bold text-orange-600 text-center">
            {monAn.ten_mon_an}
          </h3>
          <p
            className={`text-center text-xl font-bold mt-2 drop-shadow-sm ${
              isAvailable ? "text-orange-600" : "text-gray-400"
            }`}
          >
            {Number(monAn.gia).toLocaleString("vi-VN")} VND
          </p>

          {monAn.ten_danh_muc && (
            <p className="text-sm text-center text-gray-500 mt-1">
              Danh mục: {monAn.ten_danh_muc}
            </p>
          )}
          <p className="text-sm text-gray-600 mt-4">
            {monAn.mo_ta || "Không có mô tả."}
          </p>

          <div className="flex justify-end mt-6">
            <button
              onClick={() => setShowModal(true)}
              disabled={!isAvailable}
              aria-disabled={!isAvailable}
              className={`w-12 h-12 flex items-center justify-center rounded-full text-white shadow-lg transition
                ${
                  isAvailable
                    ? "bg-orange-500 hover:bg-orange-600 hover:scale-105"
                    : "bg-gray-300 cursor-not-allowed opacity-70"
                }`}
              title={isAvailable ? "Thêm vào giỏ hàng" : "Món đã hết"}
            >
              <AddIcon fontSize="small" className="text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal chọn tuỳ chọn + gộp giỏ hàng, giống MenuScreen */}
      <ThemMon
        isOpen={showModal}
        monAn={monAn}
        onClose={() => setShowModal(false)}
        onConfirm={(m, quantity, extras, aranaText) => {
          const raw =
            ls.get<GioHangItem[]>("gioHang") ??
            JSON.parse(localStorage.getItem("gioHang") || "[]");
          const current: GioHangItem[] = Array.isArray(raw) ? raw : [];

          const cleanedPath = m.url_hinh?.split("Image")[0].trim() || "";
          const imageUrl = m.url_hinh
            ? m.url_hinh.startsWith("http")
              ? cleanedPath
              : `http://localhost:8000${cleanedPath}`
            : "/no-image.png";

          const newItem: GioHangItem = {
            monAn: {
              id_mon_an: m.id_mon_an,
              ten_mon_an: m.ten_mon_an,
              gia: m.gia,
              url_hinh: imageUrl,
            },
            quantity,
            extras,
            aranaText,
          };

          const foundIndex = current.findIndex(
            (item) =>
              item.monAn.id_mon_an === newItem.monAn.id_mon_an &&
              item.aranaText.trim() === newItem.aranaText.trim() &&
              JSON.stringify([...item.extras].sort()) ===
                JSON.stringify([...extras].sort())
          );

          if (foundIndex !== -1) {
            current[foundIndex].quantity += quantity;
          } else {
            current.push(newItem);
          }

          ls.set("gioHang", current, TTLs.gioHang);
        }}
      />
    </div>
  );
};

export default ChiTietMonAn;
