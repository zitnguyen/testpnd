import React, { useEffect, useMemo, useState } from "react";
import { Switch, Pagination, Snackbar } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { layDanhSachMonAnNV, capNhatTrangThaiMonNV } from "@/api/mon-an-nv-api";
import { layTatCaDanhMuc } from "@/api/danh-muc-api";

const ThucDonNhanVien: React.FC = () => {
  // ❌ bỏ dishes local state để tránh loop
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;
  const [category, setCategory] = useState(0);
  const [sortPrice, setSortPrice] = useState<"asc" | "desc">("asc");
  const [categories, setCategories] = useState<any[]>([]);

  const navigate = useNavigate();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["monAnNV", search, category, sortPrice, page],
    queryFn: () =>
      layDanhSachMonAnNV({
        search: search || undefined,
        category_id: category || undefined,
        sort: sortPrice,
        page,
      }),
    // v5: thay keepPreviousData
    placeholderData: (prev) => prev,
  });

  // ✅ Chuẩn hoá dữ liệu từ nhiều dạng trả về của BE
  const { dishes, total } = useMemo(() => {
    const ax = data?.data ?? {};
    const items =
      (Array.isArray(ax?.data?.data) && ax.data.data) ||
      (Array.isArray(ax?.data) && ax.data) ||
      (Array.isArray(ax?.du_lieu) && ax.du_lieu) ||
      [];
    const _total =
      (typeof ax?.data?.total === "number" && ax.data.total) ||
      (typeof ax?.total === "number" && ax.total) ||
      (typeof ax?.tong_so === "number" && ax.tong_so) ||
      (Array.isArray(items) ? items.length : 0);

    return {
      dishes: Array.isArray(items) ? items : [], // luôn là mảng
      total: Number(_total) || 0,
    };
  }, [data]);

  // ✅ Lấy danh mục
  useEffect(() => {
    (async () => {
      try {
        const res = await layTatCaDanhMuc();
        setCategories(res?.du_lieu || res?.data || []);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  // ✅ Cập nhật trạng thái xong refetch thay vì setDishes thủ công
  const handleStatusChange = async (id: number, newStatus: number) => {
    const rs = await capNhatTrangThaiMonNV(id, newStatus);
    if (!rs) return;
    setSnackbarOpen(true);
    refetch();
  };

  return (
    <div className="min-h-screen">
      {/* Content without fixed header - using layout navbar */}
      <div className="px-4 lg:px-0 py-4 lg:py-6">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white text-lg lg:text-xl font-bold">
                  🍽️
                </span>
              </div>
              <div>
                <h1 className="text-lg lg:text-2xl font-bold text-gray-900">
                  Menu
                </h1>
                <p className="text-xs lg:text-sm text-gray-500">
                  Quản lý món ăn
                </p>
              </div>
            </div>

            {/* Stats Badge - Hidden on mobile, shown on desktop */}
            <div className="hidden lg:flex items-center gap-2 bg-orange-50 rounded-full px-4 py-2 border border-orange-200 shadow-sm">
              <span className="text-orange-600 font-semibold text-sm">món</span>
            </div>
          </div>
        </div>

        {/* Mobile-First Search & Filter */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 lg:p-6 mb-6">
          {/* Search Bar - màu trắng sáng */}
          <div className="relative mb-4">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
              <div className="w-5 h-5 lg:w-6 lg:h-6 text-orange-400">
                <svg
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  className="w-full h-full"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm món ăn yêu thích..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="block w-full pl-12 lg:pl-14 pr-4 py-4 lg:py-5 text-sm lg:text-base font-medium border-2 border-orange-200 rounded-2xl bg-white focus:bg-white focus:border-orange-400 focus:shadow-xl focus:shadow-orange-100/50 placeholder-orange-400 text-gray-900 transition-all duration-300 outline-none transform focus:scale-[1.01]"
              style={{ boxShadow: "0 2px 8px rgba(249,115,22,0.05)" }}
            />
            {/* Decorative border */}
            <div className="absolute inset-0 rounded-2xl border-2 border-orange-100 opacity-40 pointer-events-none -z-10"></div>
          </div>

          {/* Filter Pills - Mobile Scrollable */}
          <div className="flex gap-3 lg:gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {/* Category Filter - màu trắng sáng */}
            <select
              value={category}
              onChange={(e) => {
                setCategory(Number(e.target.value));
                setPage(1);
              }}
              className="flex-shrink-0 px-4 py-2.5 lg:px-5 lg:py-3 text-sm lg:text-base font-semibold text-gray-700 bg-white border-2 border-orange-200 rounded-2xl focus:outline-none focus:ring-0 focus:border-orange-400 focus:bg-white hover:shadow-lg hover:shadow-orange-100/50 transition-all duration-300 cursor-pointer transform hover:scale-[1.03]"
              style={{ boxShadow: "0 2px 8px rgba(249,115,22,0.05)" }}
            >
              <option key={0} value={0}>
                Tất cả danh mục
              </option>
              {categories?.map((opt: any) => (
                <option key={opt.id_danh_muc} value={opt.id_danh_muc}>
                  {opt.ten_danh_muc}
                </option>
              ))}
            </select>

            {/* Price Sort - màu trắng sáng */}
            <select
              value={sortPrice}
              onChange={(e) => setSortPrice(e.target.value as "asc" | "desc")}
              className="flex-shrink-0 px-4 py-2.5 lg:px-5 lg:py-3 text-sm lg:text-base font-semibold text-gray-700 bg-white border-2 border-orange-200 rounded-2xl focus:outline-none focus:ring-0 focus:border-orange-400 focus:bg-white hover:shadow-lg hover:shadow-orange-100/50 transition-all duration-300 cursor-pointer transform hover:scale-[1.03]"
              style={{ boxShadow: "0 2px 8px rgba(249,115,22,0.05)" }}
            >
              <option value="asc">💰 Giá tăng dần</option>
              <option value="desc">💎 Giá giảm dần</option>
            </select>

            {/* Status Filter - Mobile friendly, màu trắng sáng */}
            <div className="flex-shrink-0 px-4 py-2.5 lg:px-5 lg:py-3 text-sm lg:text-base font-bold text-orange-600 bg-white rounded-2xl border-2 border-orange-200 shadow-lg shadow-orange-100/50">
              📊 món
            </div>
          </div>
        </div>

        {/* Modern Dishes Grid - Mobile Optimized */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 lg:p-6 mb-6">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 lg:gap-6">
            {dishes?.map((item: any) => (
              <div
                key={item.id_mon_an}
                className="group bg-white rounded-2xl lg:rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 hover:border-orange-300 hover:scale-[1.02] cursor-pointer"
              >
                {/* Image Container */}
                <div
                  className="relative aspect-square overflow-hidden bg-gray-100"
                  onClick={() =>
                    navigate(`/nhanvien/menu/chitiet/${item.id_mon_an}`)
                  }
                >
                  <img
                    src={item.url_hinh}
                    alt={item.url_hinh}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    loading="lazy"
                  />

                  {/* Status Badge - Top Left */}
                  <div
                    className={`absolute top-2 left-2 lg:top-3 lg:left-3 px-2 py-1 lg:px-3 lg:py-1.5 rounded-full text-xs font-bold shadow-lg backdrop-blur-sm ${
                      item.kha_dung === 1
                        ? "bg-green-500/95 text-white border border-green-400"
                        : "bg-red-500/95 text-white border border-red-400"
                    }`}
                  >
                    {item.kha_dung === 1 ? "✓" : "✗"}
                    <span className="hidden lg:inline ml-1">
                      {item.kha_dung === 1 ? "Có sẵn" : "Hết món"}
                    </span>
                  </div>

                  {/* ID Badge - Top Right */}
                  <div className="absolute top-2 right-2 lg:top-3 lg:right-3 bg-black/70 text-white rounded-full w-6 h-6 lg:w-10 lg:h-10 flex items-center justify-center text-xs lg:text-base font-bold shadow-lg backdrop-blur-sm">
                    {item.id_mon_an}
                  </div>

                  {/* Gradient Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Price Badge - Bottom Right */}
                  <div className="absolute bottom-2 right-2 lg:bottom-3 lg:right-3 bg-orange-500/95 text-white px-2 py-1 lg:px-3 lg:py-1.5 rounded-full text-xs lg:text-sm font-bold shadow-lg backdrop-blur-sm border border-orange-400">
                    {item.gia.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })}
                  </div>
                </div>

                {/* Content */}
                <div className="p-2 lg:p-5">
                  <div className="mb-2 lg:mb-4">
                    <h3 className="font-bold text-sm lg:text-lg text-gray-900 mb-1 lg:mb-2 line-clamp-1 group-hover:text-orange-600 transition-colors duration-300">
                      {item.ten_mon_an}
                    </h3>

                    <div className="flex items-center justify-between mb-2 lg:mb-3">
                      <div className="flex items-center gap-1">
                        <span className="text-sm lg:text-xl font-black text-orange-600">
                          {item.gia.toLocaleString("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          })}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          đ
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 bg-gray-50 px-1.5 py-0.5 lg:px-2 lg:py-1 rounded-full">
                        #{item.id_mon_an}
                      </div>
                    </div>

                    {/* Category Badge */}
                    <div className="mb-2 lg:mb-3">
                      <span
                        className={`inline-block px-2 py-0.5 lg:px-3 lg:py-1 rounded-full text-xs font-semibold ${
                          item.danh_muc.ten_danh_muc === "Món chính"
                            ? "bg-blue-100 text-blue-700"
                            : item.danh_muc.ten_danh_muc === "Đồ uống"
                            ? "bg-cyan-100 text-cyan-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        <span className="hidden lg:inline ml-1">
                          {item.danh_muc.ten_danh_muc}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Toggle Switch with Label */}
                  <div className="flex items-center justify-between pt-2 lg:pt-3 border-t border-gray-100">
                    <span className="text-xs lg:text-sm font-medium text-gray-600">
                      Trạng thái
                    </span>
                    <div className="flex items-center gap-1 lg:gap-2">
                      <span
                        className={`text-xs font-medium ${
                          item.kha_dung === 1
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {item.kha_dung === 1 ? "Có sẵn" : "Hết món"}
                      </span>
                      <Switch
                        checked={item.kha_dung === 1}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusChange(
                            item.id_mon_an,
                            e.target.checked ? 1 : 0
                          );
                        }}
                        size="small"
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: "#10b981",
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                            {
                              backgroundColor: "#10b981",
                            },
                          "& .MuiSwitch-track": {
                            backgroundColor: "#e5e7eb",
                          },
                          "& .MuiSwitch-thumb": {
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                          },
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Decorative Bottom Accent */}
                <div className="h-1 bg-gradient-to-r from-orange-400 via-red-500 to-orange-400 group-hover:h-2 transition-all duration-300" />
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Pagination - Mobile First */}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 lg:p-6">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50/30 rounded-xl p-4 lg:p-6 border border-gray-200/50">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              {/* Mobile Stats */}
              <div className="flex items-center gap-4 order-2 lg:order-1">
                <div className="text-sm font-semibold text-gray-700 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm">
                  📄 Trang {page} / {Math.ceil(total / rowsPerPage)}
                </div>
                <div className="hidden sm:block text-sm font-medium text-gray-600 bg-orange-50 px-4 py-2 rounded-xl border border-orange-200">
                  📊 {total} món ăn
                </div>
              </div>

              {/* Pagination Controls */}
              <div className="order-1 lg:order-2">
                <Pagination
                  count={Math.ceil(total / rowsPerPage)}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                  size="large"
                  siblingCount={1}
                  boundaryCount={1}
                  sx={{
                    "& .MuiPaginationItem-root": {
                      minWidth: { xs: "36px", lg: "44px" },
                      height: { xs: "36px", lg: "44px" },
                      fontSize: { xs: "0.875rem", lg: "1rem" },
                      fontWeight: 700,
                      color: "#6b7280",
                      border: "2px solid #e5e7eb",
                      backgroundColor: "white",
                      borderRadius: "12px",
                      margin: "0 2px",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        backgroundColor: "#f97316",
                        color: "white",
                        borderColor: "#f97316",
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(249, 115, 22, 0.3)",
                      },
                      "&.Mui-selected": {
                        backgroundColor: "#ea580c",
                        color: "white",
                        borderColor: "#ea580c",
                        boxShadow: "0 4px 12px rgba(234, 88, 12, 0.4)",
                        "&:hover": {
                          backgroundColor: "#dc2626",
                          borderColor: "#dc2626",
                          transform: "translateY(-2px)",
                        },
                      },
                      "&.MuiPaginationItem-ellipsis": {
                        border: "none",
                        backgroundColor: "transparent",
                        color: "#9ca3af",
                        "&:hover": {
                          backgroundColor: "transparent",
                          transform: "none",
                        },
                      },
                    },
                  }}
                />
              </div>

              {/* Desktop Stats */}
              <div className="hidden lg:flex items-center gap-4 order-3">
                <div className="text-sm font-medium text-gray-600 bg-blue-50 px-4 py-2 rounded-xl border border-blue-200">
                  🎯{" "}
                  {`${(page - 1) * rowsPerPage + 1}-${Math.min(
                    page * rowsPerPage,
                    total
                  )}`}{" "}
                  trong {total}
                </div>
                <div className="text-sm font-medium text-gray-600 bg-green-50 px-4 py-2 rounded-xl border border-green-200">
                  📋 {rowsPerPage} món/trang
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
        message="Trạng thái món ăn đã được cập nhật"
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        sx={{
          "& .MuiSnackbarContent-root": {
            backgroundColor: "#f97316",
            color: "white",
            borderRadius: "12px",
            fontWeight: 500,
          },
        }}
      />

      {/* Custom Styles */}
      <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default ThucDonNhanVien;
