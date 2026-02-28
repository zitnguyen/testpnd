import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Switch, CircularProgress, Snackbar, Alert } from "@mui/material";
import monAnNvApi from "@/api/mon-an-nv-api";

interface Dish {
  id: number;
  name: string;
  price: number;
  status: "available" | "sold_out" | "preparing";
  image: string;
  description: string;
  category?: string;
  ingredients?: string[];
  cookingTime?: number;
}

const STATUS_OPTIONS = {
  available: "Có sẵn",
  sold_out: "Hết món",
  preparing: "Đang chuẩn bị",
};

const STATUS_COLORS = {
  available: "bg-green-100 text-green-700 border-green-300",
  sold_out: "bg-red-100 text-red-600 border-red-300",
  preparing: "bg-yellow-100 text-yellow-700 border-yellow-300",
};

// Helper function to format price
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
  }).format(price);
};

const ChiTietNhanVien: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [dish, setDish] = useState<Dish | any>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [status, setStatus] = useState<number>();

  useEffect(() => {
    const fetchDish = async () => {
      try {
        setLoading(true);
        const item = await monAnNvApi.layMonAnNVTheoId(Number(id)); // <-- trả MonAnNV
        setDish(item); // <-- set thẳng payload
      } catch (err) {
        setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDish();
  }, [id]);

  const handleStatusChange = async (newStatus: number) => {
    if (!dish) return;
    try {
      setUpdating(true);
      await monAnNvApi.capNhatTrangThaiMonNV(dish.id_mon_an, newStatus); // <-- truyền id_mon_an
      setDish((prev: any) => (prev ? { ...prev, kha_dung: newStatus } : prev));
      setShowSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể cập nhật trạng thái"
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <section className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-yellow-50">
        <div className="flex flex-col items-center gap-6">
          <CircularProgress size={60} sx={{ color: "#f97316" }} />
          <p className="text-gray-600 text-xl">Đang tải thông tin món ăn...</p>
        </div>
      </section>
    );
  }

  if (error || !dish) {
    return (
      <section className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-yellow-50">
        <div className="w-full bg-white rounded-3xl shadow-2xl border-2 border-red-200 p-8 sm:p-12 flex flex-col items-center">
          <div className="text-red-600 text-center mb-8">
            <div className="text-8xl mb-4">😕</div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
              Có lỗi xảy ra
            </h2>
            <p className="text-gray-600 text-lg">
              {error || "Không tìm thấy món ăn"}
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-gray-400 via-gray-500 to-gray-400 text-white font-bold hover:scale-105 transition text-xl shadow-lg"
          >
            Quay lại
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Hero Header */}
      <div className="relative bg-gradient-to-r from-orange-500 to-red-500 py-6 px-4 lg:px-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-all duration-300"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white">
              Chi tiết món ăn
            </h1>
            <p className="text-orange-100">Thông tin và quản lý món ăn</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Image & Visual Info */}
          <div className="space-y-6">
            {/* Main Image */}
            <div className="relative group">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 shadow-2xl">
                <img
                  src={dish?.url_hinh}
                  alt={dish?.ten_mon_an}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/logo.jpg";
                  }}
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              {/* ID Badge */}
              <div className="absolute -top-3 -right-3 bg-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white">
                #{dish.id_mon_an}
              </div>

              {/* Status Badge */}
              <div className="absolute top-4 left-4">
                <span
                  className={`px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm border-2 ${
                    dish.kha_dung === 1
                      ? "bg-green-100 text-green-700 border-green-300"
                      : "bg-red-100 text-red-700 border-red-300"
                  }`}
                >
                  {dish.kha_dung === 1 ? "Có sẵn" : "Hết món"}
                </span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <div className="text-center">
                  <div className="text-3xl mb-2">💰</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatPrice(dish.gia)}
                  </div>
                  <div className="text-sm text-gray-500">Giá món ăn</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <div className="text-center">
                  <div className="text-3xl mb-2">🍽️</div>
                  <div className="text-sm text-gray-500">Danh mục</div>
                  <div className="text-lg font-bold text-gray-800">
                    {dish.danh_muc?.ten_danh_muc || "Món ăn"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Information & Controls */}
          <div className="space-y-8">
            {/* Title Section */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
              <div className="text-center lg:text-left">
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  {dish?.ten_mon_an}
                </h1>
              </div>
            </div>

            {/* Status Control */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-orange-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                    />
                  </svg>
                </div>
                Quản lý trạng thái
              </h3>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-gray-600 font-medium">
                    Trạng thái hiện tại:
                  </span>
                  <Switch
                    checked={dish.kha_dung === 1}
                    color="success"
                    onChange={(e) =>
                      handleStatusChange(e.target.checked ? 1 : 0)
                    }
                    disabled={updating}
                    size="medium"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-bold shadow-md border-2 ${
                      dish.kha_dung === 1
                        ? "bg-green-100 text-green-700 border-green-300"
                        : "bg-red-100 text-red-700 border-red-300"
                    }`}
                  >
                    {dish.kha_dung === 1 ? "Có sẵn" : "Hết món"}
                  </span>
                  {updating && (
                    <CircularProgress size={24} sx={{ color: "#f97316" }} />
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                Mô tả món ăn
              </h3>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                <p className="text-gray-700 leading-relaxed text-lg">
                  {dish.mo_ta}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => navigate(-1)}
                className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-gray-500 to-gray-600 text-white font-bold hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="w-5 h-5 transition-transform group-hover:-translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Quay lại
                </span>
              </button>

              <button
                onClick={() => window.location.reload()}
                className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="w-5 h-5 transition-transform group-hover:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Làm mới
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setShowSuccess(false)}
          severity="success"
          sx={{ width: "100%" }}
        >
          Cập nhật trạng thái thành công!
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={5000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setError(null)}
          severity="error"
          sx={{ width: "100%" }}
        >
          {error}
        </Alert>
      </Snackbar>
    </section>
  );
};

export default ChiTietNhanVien;
