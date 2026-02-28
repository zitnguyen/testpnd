import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import axiosClient from "@/config/axios";

interface SmallChangeData {
  id: number;
  id_don_hang: number;
  so_tien_thoi_goc: number;
  so_tien_thoi_thuc_te: number;
  ly_do: string;
  nguoi_xu_ly: string;
  thoi_gian_xu_ly: string;
  ghi_chu: string;
  don_hang?: {
    id_don_hang: number;
    tong_tien: number;
    ban_an?: {
      ten_ban: string;
    };
    cua_hang?: {
      ten_cua_hang: string;
    };
  };
}

interface Statistics {
  tong_so_giao_dich: number;
  tong_tien_thoi_goc: number;
  tong_tien_thoi_thuc_te: number;
  tong_tien_khong_thoi: number;
  trung_binh_tien_thoi: number;
}

const QuanLyTienLe: React.FC = () => {
  const [smallChangeData, setSmallChangeData] = useState<SmallChangeData[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    ngay_bat_dau: "",
    ngay_ket_thuc: "",
    id_cua_hang: "",
  });

  // Load dữ liệu tiền thối nhỏ
  const loadSmallChangeData = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        per_page: 20,
        ...filters,
      };

      const response = await axiosClient.get("/tien-thoi-nho", { params });

      if (response.data.status === "success") {
        setSmallChangeData(response.data.data.data);
        setTotalPages(response.data.data.last_page);
      }
    } catch (error) {
      console.error("Lỗi load dữ liệu tiền thối nhỏ:", error);
      toast.error("Không thể tải dữ liệu tiền thối nhỏ");
    } finally {
      setLoading(false);
    }
  };

  // Load thống kê
  const loadStatistics = async () => {
    try {
      const params = { ...filters };
      const response = await axiosClient.get("/tien-thoi-nho/thong-ke", {
        params,
      });

      if (response.data.status === "success") {
        setStatistics(response.data.data.tong_quat);
      }
    } catch (error) {
      console.error("Lỗi load thống kê:", error);
    }
  };

  useEffect(() => {
    loadSmallChangeData();
    loadStatistics();
  }, [currentPage, filters]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("vi-VN");
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Quản lý Tiền thối nhỏ
          </h1>
          <p className="text-gray-600">
            Theo dõi và quản lý các giao dịch có tiền thối dưới 1000đ
          </p>
        </div>

        {/* Thống kê tổng quan */}
        {statistics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6"
          >
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">Tổng giao dịch</div>
              <div className="text-2xl font-bold text-blue-600">
                {statistics.tong_so_giao_dich}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">Tổng tiền thối gốc</div>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(statistics.tong_tien_thoi_goc)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">
                Tổng tiền thối thực tế
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(statistics.tong_tien_thoi_thuc_te)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">Tổng tiền không thối</div>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(statistics.tong_tien_khong_thoi)}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-500">Trung bình tiền thối</div>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(statistics.trung_binh_tien_thoi)}
              </div>
            </div>
          </motion.div>
        )}

        {/* Bộ lọc */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ngày bắt đầu
              </label>
              <input
                type="date"
                value={filters.ngay_bat_dau}
                onChange={(e) =>
                  handleFilterChange("ngay_bat_dau", e.target.value)
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ngày kết thúc
              </label>
              <input
                type="date"
                value={filters.ngay_ket_thuc}
                onChange={(e) =>
                  handleFilterChange("ngay_ket_thuc", e.target.value)
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cửa hàng
              </label>
              <input
                type="text"
                placeholder="ID cửa hàng"
                value={filters.id_cua_hang}
                onChange={(e) =>
                  handleFilterChange("id_cua_hang", e.target.value)
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
          </div>
        </div>

        {/* Bảng dữ liệu */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Đơn hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bàn
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiền thối gốc
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiền thối thực tế
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lý do
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Người xử lý
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    </td>
                  </tr>
                ) : smallChangeData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      Không có dữ liệu tiền thối nhỏ
                    </td>
                  </tr>
                ) : (
                  smallChangeData.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          #{item.don_hang?.id_don_hang}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency(item.don_hang?.tong_tien || 0)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {item.don_hang?.ban_an?.ten_ban || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-red-600">
                          {formatCurrency(item.so_tien_thoi_goc)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-600">
                          {formatCurrency(item.so_tien_thoi_thuc_te)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {item.ly_do}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {item.nguoi_xu_ly}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {formatDate(item.thoi_gian_xu_ly)}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Phân trang */}
          {totalPages > 1 && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Trước
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Sau
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Trang <span className="font-medium">{currentPage}</span> của{" "}
                    <span className="font-medium">{totalPages}</span>
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            page === currentPage
                              ? "z-10 bg-blue-50 border-blue-500 text-blue-600"
                              : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuanLyTienLe;
