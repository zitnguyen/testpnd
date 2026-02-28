import { useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import orderApi, { Order, OrderItem } from "../../../api/don-hang-api";

const DonHangNhanVien: React.FC = () => {
  const [tableFilter, setTableFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const ITEMS_PER_PAGE = 8;

  const [debouncedSearch, setDebouncedSearch] = React.useState(search);
  const [debouncedTableFilter, setDebouncedTableFilter] =
    React.useState(tableFilter);

  // Debounce search terms
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTableFilter(tableFilter);
    }, 500);
    return () => clearTimeout(timer);
  }, [tableFilter]);

  const STORE_ID = 1; // TODO: thay bằng id cửa hàng thật từ user login/session

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "donHang-nv",
      page,
      debouncedSearch,
      debouncedTableFilter,
      STORE_ID,
    ],
    queryFn: () =>
      orderApi.nvLayDanhSachDon({
        page,
        limit: ITEMS_PER_PAGE,
        search: debouncedSearch || undefined,
        table_filter: debouncedTableFilter || undefined,
        id_cua_hang: STORE_ID,
      }),
  });

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedTableFilter]);

  const payload = data?.data;
  const apiData = payload?.data ?? payload?.du_lieu ?? payload;

  const currentOrders: Order[] = useMemo(
    () => (apiData?.data ? apiData.data : []),
    [apiData?.data]
  );

  const totalItems = apiData?.total ?? 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const currentPage = apiData?.current_page ?? page;

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);

  useEffect(() => {}, [currentOrders]);

  const stripVN = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const getStatusInfo = (raw: string) => {
    if (!raw) {
      return {
        color: "bg-gray-400",
        shadowColor: "shadow-gray-400/50",
        label: "Không xác định",
      };
    }
    let status = raw.trim();
    switch (status) {
      case "1":
      case "Cho":
      case "ChoCheBien":
        status = "Chờ chế biến";
        break;
      case "3":
      case "DangCheBien":
        status = "Đang chế biến";
        break;
      case "4":
      case "DaPhucVu":
        status = "Đã phục vụ";
        break;
      case "5":
      case "Huy":
        status = "Đã huỷ món";
        break;
    }
    const simple = stripVN(status);
    if (simple.includes("huy")) status = "Đã huỷ món";
    switch (status) {
      case "Chờ chế biến":
        return {
          color: "bg-blue-500",
          shadowColor: "shadow-blue-500/50",
          label: status,
        };
      case "Đang chế biến":
        return {
          color: "bg-amber-400",
          shadowColor: "shadow-amber-400/50",
          label: status,
        };
      case "Đã phục vụ":
        return {
          color: "bg-emerald-400",
          shadowColor: "shadow-emerald-400/50",
          label: status,
        };
      case "Đã huỷ món":
        return {
          color: "bg-red-400",
          shadowColor: "shadow-red-400/50",
          label: status,
        };
      default:
        return {
          color: "bg-gray-400",
          shadowColor: "shadow-gray-400/50",
          label: "Không xác định",
        };
    }
  };

  const handleOpenDetail = (orderId: number) => {
    navigate(`/nhanvien/don-hang/${orderId}`);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-400/10 to-pink-600/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-gray-200/50">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 sm:gap-6">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="text-xs sm:text-sm font-medium text-gray-500">
                      Đơn hàng hiện tại
                    </div>
                    <div className="text-base sm:text-lg font-bold text-gray-900">
                      Chờ cập nhật
                    </div>
                  </div>
                </div>
                <div className="hidden sm:block w-px h-12 bg-gray-200"></div>
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-600">
                    Chú thích trạng thái:
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-xs text-gray-600">
                        Chờ chế biến
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                      <span className="text-xs text-gray-600">
                        Đang chế biến
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
                      <span className="text-xs text-gray-600">Đã phục vụ</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <span className="text-xs text-gray-600">Hủy món</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right sm:ml-auto">
                <div className="text-xs sm:text-sm font-medium text-gray-500">
                  Hôm nay
                </div>
                <div className="text-base sm:text-lg font-bold text-gray-900">
                  {new Date().toLocaleDateString("vi-VN")}
                </div>
              </div>
            </div>

            <div className="sm:hidden">
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">Chờ chế biến</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                  <span className="text-xs text-gray-600">Đang phục vụ</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                  <span className="text-xs text-gray-600">Đã phục vụ</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span className="text-xs text-gray-600">Hủy món</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-gray-200/50">
          <div className="flex flex-col gap-4">
            {/* Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Tìm kiếm theo mã đơn, tên bàn, tên món..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 text-sm placeholder-gray-500"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <span className="text-lg">×</span>
                </button>
              )}
            </div>

            {/* Filter by Table */}
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Results count */}
              <div className="flex items-center text-sm text-gray-600 bg-gray-100/80 px-4 py-2.5 rounded-lg backdrop-blur-sm">
                <span className="font-medium">{totalItems}</span>
                <span className="ml-1">đơn hàng</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {isLoading || isFetching ? (
            Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
              <div
                key={index}
                className="bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-gray-200/50 h-[400px] sm:h-[480px] animate-pulse"
              >
                <div className="p-4 sm:p-6 h-full flex flex-col">
                  <div className="h-4 bg-gray-300 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4 w-3/4"></div>
                  <div className="flex-1 space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-3 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                  <div className="h-10 bg-gray-300 rounded mt-4"></div>
                </div>
              </div>
            ))
          ) : currentOrders.length > 0 ? (
            currentOrders.map((order: Order, index: number) => (
              <div
                key={`${order.id_don_hang}-${index}`}
                className={`group relative bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-gray-200/50 hover:shadow-2xl hover:shadow-gray-900/10 transition-all duration-500 cursor-pointer hover:-translate-y-1 sm:hover:-translate-y-2 overflow-hidden h-[400px] sm:h-[480px] flex flex-col animate-fade-in`}
                onClick={() => handleOpenDetail(order.id_don_hang)}
              >
                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-gray-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                {/* Card Content */}
                <div className="relative z-10 p-4 sm:p-6 lg:p-8 flex flex-col h-full">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3 sm:mb-4 flex-shrink-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div>
                          <div className="text-xs font-medium text-gray-500">
                            Đơn hàng: #{order.id_don_hang}
                          </div>
                          <div className="text-xs font-medium text-gray-500">
                            Bàn: {order.ban_an?.ten_ban || "?"}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium text-gray-500">
                        Tổng tiền
                      </div>
                      <div className="text-sm sm:text-sm font-black text-gray-900 leading-tight">
                        {new Intl.NumberFormat("vi-VN").format(order.tong_tien)}{" "}
                        vnđ
                      </div>
                    </div>
                  </div>

                  {/* Status Indicators */}
                  <div className="flex items-center justify-between mb-4 sm:mb-6 flex-shrink-0">
                    <div className="text-xs sm:text-sm font-medium text-gray-600">
                      {order.chi_tiet_don_hang?.length || 0} món
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      {order.chi_tiet_don_hang
                        ?.slice(0, 4)
                        .map((item: OrderItem, idx: number) => {
                          const orderServed =
                            getStatusInfo(order.trang_thai_don_hang || "")
                              .label === "Đã phục vụ";
                          const itemInfo = getStatusInfo(
                            item.trang_thai_che_bien || ""
                          );
                          const statusInfo =
                            orderServed && itemInfo.label !== "Hủy món"
                              ? getStatusInfo("Đã phục vụ")
                              : itemInfo;
                          return (
                            <div
                              key={idx}
                              className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full shadow-sm ${statusInfo.color} ${statusInfo.shadowColor}`}
                            ></div>
                          );
                        })}
                      {order.chi_tiet_don_hang &&
                        order.chi_tiet_don_hang.length > 4 && (
                          <span className="text-xs font-medium text-gray-500 ml-1">
                            +{order.chi_tiet_don_hang.length - 4}
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="flex-1 mb-4 sm:mb-6 overflow-hidden">
                    <div className="h-[140px] sm:h-[180px] overflow-y-auto space-y-1 sm:space-y-2 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      {order.chi_tiet_don_hang?.map(
                        (item: OrderItem, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 sm:gap-3 py-1.5 px-2 sm:px-3 bg-gray-50/50 rounded-lg sm:rounded-xl"
                          >
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl overflow-hidden flex-shrink-0 bg-gray-200">
                              {item.mon_an?.url_hinh ? (
                                <img
                                  src={item.mon_an?.url_hinh}
                                  alt={item.mon_an?.ten_mon_an || "Món ăn"}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                  <span className="text-gray-400 text-xs">
                                    🍽️
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Thông tin món ăn */}
                            <div className="flex-1 min-w-0 flex items-center justify-between">
                              <span className="text-xs font-medium text-gray-700 truncate">
                                {item.mon_an?.ten_mon_an || "Món ăn"}
                              </span>
                              <span className="text-xs font-bold text-gray-900 ml-2 flex-shrink-0">
                                ×{item.so_luong}
                              </span>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Date */}
                  <div className="text-xs font-medium text-gray-500 mb-4 sm:mb-6 flex-shrink-0">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString("vi-VN")
                      : ""}
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleOpenDetail(order.id_don_hang)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 group-hover:scale-[1.02] flex-shrink-0 text-sm sm:text-base"
                  >
                    Xem chi tiết
                  </button>
                </div>

                {/* Hover accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12 sm:py-16">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Không có đơn hàng nào
              </h3>
              <p className="text-gray-500 text-center max-w-md">
                {search || tableFilter
                  ? "Không tìm thấy đơn hàng phù hợp với từ khóa tìm kiếm."
                  : "Hiện tại chưa có đơn hàng nào cần xử lý."}
              </p>
              {(search || tableFilter) && (
                <button
                  onClick={() => {
                    setSearch("");
                    setTableFilter("");
                  }}
                  className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 sm:p-6 mt-6 sm:mt-8 border border-gray-200/50">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Page info */}
              <div className="text-sm text-gray-600">
                Hiển thị <span className="font-medium">{startIndex + 1}</span> -{" "}
                <span className="font-medium">
                  {Math.min(endIndex, totalItems)}
                </span>{" "}
                trong <span className="font-medium">{totalItems}</span> đơn hàng
              </div>

              {/* Pagination controls */}
              <div className="flex items-center gap-2">
                {/* Previous button */}
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    page === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-orange-50 hover:text-orange-600 border border-gray-300"
                  }`}
                >
                  ‹ Trước
                </button>

                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => {
                      if (
                        pageNum === 1 ||
                        pageNum === totalPages ||
                        (pageNum >= page - 1 && pageNum <= page + 1)
                      ) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 ${
                              pageNum === page
                                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                                : "bg-white text-gray-700 hover:bg-orange-50 hover:text-orange-600 border border-gray-300"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      } else if (pageNum === page - 2 || pageNum === page + 2) {
                        return (
                          <span key={pageNum} className="px-2 text-gray-400">
                            ...
                          </span>
                        );
                      }
                      return null;
                    }
                  )}
                </div>

                {/* Next button */}
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                    page === totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-orange-50 hover:text-orange-600 border border-gray-300"
                  }`}
                >
                  Sau ›
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default DonHangNhanVien;
