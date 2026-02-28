import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import MenuIcon from "@mui/icons-material/Menu";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AddIcon from "@mui/icons-material/Add";
import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import { layTatCaMonAn } from "../../api/mon-an-api";
import ThemMon from "../../components/khachhang/them-mon";
import { useDebounce } from "../../hooks/useDebounce";
import { ls, TTLs } from "@/api/dang-nhap-api";

interface DanhMuc {
  id_danh_muc: number;
  ten_danh_muc: string;
}
interface MonAn {
  id_mon_an: number;
  ten_mon_an: string;
  mo_ta?: string;
  gia: string;
  url_hinh?: string;
  kha_dung?: number | boolean;
  danh_muc?: { id_danh_muc?: number; ten_danh_muc?: string };
  ten_danh_muc?: string;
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

/** Đọc key đã lưu: ưu tiên ls.get(); nếu localStorage là JSON TTL {v,e} thì trả parsed.v */
const getPersistedParam = (key: string): string => {
  const ttlVal = ls.get<any>(key);
  if (ttlVal !== undefined && ttlVal !== null) return String(ttlVal);

  const raw = localStorage.getItem(key);
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "v" in parsed)
      return String(parsed.v);
  } catch {
    /* not JSON */
  }
  return raw;
};

const ManHinhThucDon = () => {
  const [menuItems, setMenuItems] = useState<MonAn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedMonAn, setSelectedMonAn] = useState<MonAn | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();
  const location = useLocation();

  // --- URL params (chỉ dùng q, id_danh_muc, page)
  const sp = new URLSearchParams(location.search);
  const pageFromUrl = Math.max(1, Number(sp.get("page") || "1"));
  const querySearchTerm = sp.get("q")?.trim() || "";
  const idDanhMucFromUrl = sp.get("id_danh_muc") || undefined;
  const idBanFromUrl = sp.get("id_ban"); // sẽ strip ngay sau khi lưu
  const idCuaHangFromUrl = sp.get("id_cua_hang"); // sẽ strip ngay sau khi lưu

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Giá trị hiển thị Bàn số: ưu tiên URL (khung đầu) -> persisted
  const idBanDisplay = idBanFromUrl || getPersistedParam("id_ban");

  const [soLuongGioHang, setSoLuongGioHang] = useState(0);

  const readCartCount = () => {
    const raw =
      ls.get<GioHangItem[]>("gioHang") ??
      JSON.parse(localStorage.getItem("gioHang") || "[]");
    return Array.isArray(raw) ? raw.length : 0;
  };

  /** Tạo search sạch từ URL hiện tại: chỉ giữ q, id_danh_muc, page */
  const buildSafeSearch = () => {
    const keep = new URLSearchParams();
    if (querySearchTerm) keep.set("q", querySearchTerm);
    if (idDanhMucFromUrl) keep.set("id_danh_muc", idDanhMucFromUrl);
    keep.set("page", String(currentPage));
    const s = keep.toString();
    return s ? `?${s}` : "";
  };

  // Badge giỏ hàng ban đầu
  useEffect(() => {
    setSoLuongGioHang(readCartCount());
  }, []);

  // Lắng nghe cập nhật giỏ hàng
  useEffect(() => {
    const handler = () => setSoLuongGioHang(readCartCount());
    window.addEventListener("gioHang:updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("gioHang:updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  // Đồng bộ searchTerm với q trên URL
  useEffect(() => {
    if (querySearchTerm !== undefined && querySearchTerm !== searchTerm) {
      setSearchTerm(querySearchTerm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [querySearchTerm]);

  // Lưu id từ URL -> storage rồi xóa khỏi URL
  useEffect(() => {
    if (!idBanFromUrl && !idCuaHangFromUrl) return;
    if (idBanFromUrl) {
      localStorage.setItem("id_ban", idBanFromUrl);
      // nếu muốn dùng TTL cho id_ban, bỏ comment dòng dưới
      // ls.set('id_ban', idBanFromUrl, TTLs?.gioHang);
    }
    if (idCuaHangFromUrl) {
      localStorage.setItem("id_cua_hang", idCuaHangFromUrl);
      // ls.set('id_cua_hang', idCuaHangFromUrl, TTLs?.gioHang);
    }
    const clean = new URLSearchParams(location.search);
    clean.delete("id_ban");
    clean.delete("id_cua_hang");
    navigate(
      {
        pathname: location.pathname,
        search: clean.toString() ? `?${clean}` : "",
      },
      { replace: true }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idBanFromUrl, idCuaHangFromUrl]);

  // Tải danh mục
  useEffect(() => {
    layTatCaDanhMuc()
      .then((data) => {
        if (data?.trang_thai === "success" && Array.isArray(data.du_lieu))
          setCategories(data.du_lieu);
        else setCategories([]);
      })
      .catch((err) => {
        console.error("Lỗi khi tải danh mục:", err);
        setCategories([]);
      });
  }, []);

  // Tải danh sách món ăn
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await layTatCaMonAn(
          debouncedSearchTerm,
          idDanhMucFromUrl ? Number(idDanhMucFromUrl) : undefined,
          currentPage
        );
        const data = res?.data;
        if (!cancelled && Array.isArray(data?.data)) {
          setMenuItems(data.data);
          setTotalPages(data.last_page);
        } else if (!cancelled) {
          setMenuItems([]);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("Lỗi khi tải món ăn:", err);
          setError("Không thể tải danh sách món ăn.");
          setMenuItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearchTerm, idDanhMucFromUrl, currentPage]);

  // Lấy currentPage từ URL
  useEffect(() => {
    if (Number.isFinite(pageFromUrl) && pageFromUrl !== currentPage)
      setCurrentPage(pageFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageFromUrl]);

  // Reset page khi đổi keyword/danh mục
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, idDanhMucFromUrl]);

  // Đồng bộ URL (chỉ q, id_danh_muc, page)
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (debouncedSearchTerm.trim())
        params.set("q", debouncedSearchTerm.trim());
      if (idDanhMucFromUrl) params.set("id_danh_muc", idDanhMucFromUrl);
      params.set("page", String(currentPage));

      const newSearch = params.toString();
      const currSearch = location.search.startsWith("?")
        ? location.search.slice(1)
        : location.search;
      if (newSearch !== currSearch) {
        navigate(
          { pathname: "/khachhang/mon-an", search: `?${newSearch}` },
          { replace: true }
        );
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    debouncedSearchTerm,
    idDanhMucFromUrl,
    currentPage,
    location.search,
    navigate,
  ]);

  // Khóa scroll khi mở modal
  useEffect(() => {
    document.body.style.overflow = showModal ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showModal]);

  const danhMucTen =
    menuItems[0]?.ten_danh_muc || menuItems[0]?.danh_muc?.ten_danh_muc || "";

  // Params cho link "Tất cả món ăn" (URL sạch)
  const allParams = new URLSearchParams();
  if (searchTerm.trim()) allParams.set("q", searchTerm.trim());
  allParams.set("page", "1");

  return (
    <div className="min-h-screen bg-white font-sans relative">
      {/* Header */}
      <div
        className="
          sticky top-0 z-20 grid grid-cols-3 items-center
          h-14 px-3 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm
        "
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {/* Left: Menu */}
        <button
          type="button"
          aria-label="Mở menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="justify-self-start p-2 rounded-full hover:bg-gray-100 active:scale-95 transition"
        >
          <MenuIcon className="text-2xl text-gray-700" />
        </button>

        {/* Center: Title */}
        <div className="justify-self-center text-center leading-tight">
          <h1 className="text-base font-semibold tracking-wide">MENU</h1>
          {idBanDisplay && (
            <p className="text-[11px] text-gray-500">Bàn số: {idBanDisplay}</p>
          )}
        </div>

        {/* Right: Actions */}
        <div className="justify-self-end flex items-center gap-1">
          <Link
            to={{ pathname: "/khachhang/don-hang", search: buildSafeSearch() }}
            aria-label="Đơn hàng"
          >
            <div className="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition">
              <ReceiptLongIcon className="text-2xl text-gray-700" />
            </div>
          </Link>

          <Link
            to={{ pathname: "/khachhang/gio-hang", search: buildSafeSearch() }}
            aria-label="Giỏ hàng"
            className="relative"
          >
            <div className="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition">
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

      {/* Side Menu */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-black text-white z-40 transform transition-transform duration-300 ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 flex flex-col gap-0 mt-10">
          <button
            onClick={() => setIsMenuOpen(false)}
            className="text-right mb-4"
          >
            ✕
          </button>
          <Link
            to={`/khachhang/mon-an?${allParams.toString()}`}
            className="hover:bg-orange-600 font-semibold px-3 py-2 border-white border-opacity-20"
            onClick={() => setIsMenuOpen(false)}
          >
            Tất cả món ăn
          </Link>
          {categories.map((category) => {
            const p = new URLSearchParams();
            if (searchTerm.trim()) p.set("q", searchTerm.trim());
            p.set("id_danh_muc", String(category.id_danh_muc));
            p.set("page", "1");
            return (
              <Link
                key={category.id_danh_muc}
                to={`/khachhang/mon-an?${p.toString()}`}
                className="hover:bg-orange-600 px-3 py-2 border-white border-opacity-20"
                onClick={() => setIsMenuOpen(false)}
              >
                {category.ten_danh_muc}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black opacity-30 z-30"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Search */}
      <div className="px-4 mt-4 flex items-center gap-2 relative z-20">
        <div className="flex items-center gap-2 bg-white rounded-full shadow-md px-3 py-1 flex-1 border border-gray-300 h-8">
          <input
            type="text"
            placeholder="Nhập tên món tìm kiếm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm px-2 py-0.5 border-none outline-none bg-transparent"
          />
          <SearchIcon className="text-xl text-gray-600" />
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="px-4 mt-2 text-orange-600 text-sm">
        <Link
          to={{ pathname: "/khachhang/mon-an", search: buildSafeSearch() }}
          className="font-bold hover:underline hover:text-orange-800 transition"
        >
          {idDanhMucFromUrl
            ? `Danh mục: ${danhMucTen || "..."}`
            : querySearchTerm
            ? "Kết quả tìm kiếm"
            : "Tất cả món ăn"}
        </Link>
      </div>

      {/* Tiêu đề */}
      <h2 className="mt-2 text-lg font-bold text-center">
        {idDanhMucFromUrl
          ? `Danh mục: ${danhMucTen || "Đang tải..."}`
          : querySearchTerm
          ? `Kết quả cho "${querySearchTerm}"`
          : "Danh sách món ăn"}
      </h2>

      {/* Danh sách món ăn */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
        {loading ? (
          <p className="col-span-full text-center">Đang tải...</p>
        ) : error ? (
          <p className="col-span-full text-center text-red-500">{error}</p>
        ) : menuItems.length === 0 ? (
          <p className="col-span-full text-center text-gray-500">
            Không tìm thấy món nào.
          </p>
        ) : (
          menuItems.map((item) => {
            const cleanedPath = item.url_hinh?.split("Image")[0].trim() || "";
            const imageUrl = item.url_hinh
              ? item.url_hinh.startsWith("http")
                ? cleanedPath
                : `http://localhost:8000${cleanedPath}`
              : "/no-image.png";
            const isAvailable = item.kha_dung === 1 || item.kha_dung === true;

            return (
              <div
                key={item.id_mon_an}
                className="relative bg-white shadow-md rounded-lg overflow-hidden hover:shadow-lg transition duration-300 flex flex-col"
              >
                <Link
                  to={{
                    pathname: `/khachhang/mon-an/${item.id_mon_an}`,
                    search: buildSafeSearch(),
                  }}
                  state={item}
                >
                  <div className="relative">
                    {!isAvailable && (
                      <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
                        Hết món rồi cha
                      </span>
                    )}
                    <img
                      src={imageUrl}
                      alt={item.ten_mon_an}
                      className={`w-full h-40 object-cover ${
                        !isAvailable ? "cursor-not-allowed select-none" : ""
                      }`}
                      loading="lazy"
                      draggable={false}
                      onClick={(e) => {
                        if (!isAvailable) {
                          e.preventDefault();
                          e.stopPropagation();
                        }
                      }}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.src.endsWith("/no-image.png"))
                          img.src = "/no-image.png";
                      }}
                    />
                  </div>
                </Link>

                <div className="flex flex-col justify-between p-3 flex-1">
                  <h3 className="text-base font-semibold text-orange-600 mt-1 line-clamp-1">
                    {item.ten_mon_an}
                  </h3>
                  <p className="text-sm text-gray-700 mt-1 mb-2 line-clamp-2 min-h-[3rem]">
                    {item.mo_ta || "Không có mô tả."}
                  </p>

                  <div className="flex justify-between items-center mt-auto">
                    <p
                      className={`font-bold text-xl ${
                        isAvailable ? "text-orange-600" : "text-gray-400"
                      }`}
                    >
                      {Number(item.gia).toLocaleString("vi-VN")} VND
                    </p>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedMonAn(item);
                        setShowModal(true);
                      }}
                      disabled={!isAvailable}
                      aria-disabled={!isAvailable}
                      className={`w-8 h-8 flex items-center justify-center rounded-full text-white shadow transition ${
                        isAvailable
                          ? "bg-orange-500 hover:bg-orange-600 hover:scale-105"
                          : "bg-gray-300 cursor-not-allowed opacity-70"
                      }`}
                      title={isAvailable ? "Thêm vào giỏ" : "Món đã hết"}
                    >
                      <AddIcon fontSize="small" className="text-white" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal thêm món */}
      <ThemMon
        isOpen={showModal}
        monAn={selectedMonAn}
        onClose={() => setShowModal(false)}
        onConfirm={(monAn, quantity, extras, aranaText) => {
          const raw =
            ls.get<GioHangItem[]>("gioHang") ??
            JSON.parse(localStorage.getItem("gioHang") || "[]");
          const current: GioHangItem[] = Array.isArray(raw) ? raw : [];

          const cleanedPath = monAn.url_hinh?.split("Image")[0].trim() || "";
          const imageUrl = monAn.url_hinh
            ? monAn.url_hinh.startsWith("http")
              ? cleanedPath
              : `http://localhost:8000${cleanedPath}`
            : "/no-image.png";

          const newItem: GioHangItem = {
            monAn: {
              id_mon_an: monAn.id_mon_an,
              ten_mon_an: monAn.ten_mon_an,
              gia: monAn.gia,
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

          if (foundIndex !== -1) current[foundIndex].quantity += quantity;
          else current.push(newItem);

          ls.set("gioHang", current, TTLs.gioHang);
          localStorage.setItem("gioHang", JSON.stringify(current));
          window.dispatchEvent(new Event("gioHang:updated"));
          setSoLuongGioHang(current.length);
        }}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 my-6">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${
              currentPage === 1
                ? "bg-gray-300 text-gray-500"
                : "bg-gray-200 hover:bg-gray-300"
            } transition`}
          >
            Trang trước
          </button>

          {(() => {
            const pages: (number | "...")[] = [];
            const delta = 1;
            const left = Math.max(2, currentPage - delta);
            const right = Math.min(totalPages - 1, currentPage + delta);

            pages.push(1);
            if (left > 2) pages.push("...");
            for (let i = left; i <= right; i++) pages.push(i);
            if (right < totalPages - 1) pages.push("...");
            if (totalPages > 1) pages.push(totalPages);

            return pages.map((p, i) =>
              p === "..." ? (
                <span
                  key={`ellipsis-${i}`}
                  className="px-2 text-gray-500 select-none"
                >
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => typeof p === "number" && setCurrentPage(p)}
                  className={`px-3 py-1 rounded ${
                    p === currentPage
                      ? "bg-orange-500 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  } transition`}
                >
                  {p}
                </button>
              )
            );
          })()}

          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded ${
              currentPage === totalPages
                ? "bg-gray-300 text-gray-500"
                : "bg-gray-200 hover:bg-gray-300"
            } transition`}
          >
            Trang sau
          </button>
        </div>
      )}
    </div>
  );
};

export default ManHinhThucDon;
