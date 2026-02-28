import { useAuth } from "../../contexts/AuthProvider";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AxiosError } from "axios";
import { xoaDanhMuc } from "../../api/danh-muc-api";
import { enqueueSnackbar } from "notistack";
import { TablePagination } from "@mui/material";
// import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";

export default function QuanLyDanhMuc() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const location = useLocation();

  const { user } = useAuth();
  const id_cua_hang1 = user?.id_cua_hang ?? 1;
  const isDoanhNghiep = user?.id_vai_tro === 4;
  // Thêm xác định role và store
  const role = Number(user?.id_vai_tro ?? 0);
  const storeId = Number(user?.id_cua_hang ?? 0);
  const isStoreManager = role === 2;

  const navigate = useNavigate();
  const { searchQuery } = useSearch();
  const [debouncedSearch] = useDebounce(searchQuery.trim(), 300);

  // Kiểm tra role doanh nghiệp (id_vai_tro === 4)
  // Đã khai báo ở trên

  useEffect(() => {
    if (location.state?.newCategory) {
      setCategories((prev) => [location.state.newCategory, ...prev]);
      navigate(location.pathname, { replace: true }); // Xoá state để tránh thêm lại khi F5
    }
  }, [location.state]);
  // tách hàm load để có thể gọi lại khi menu thay đổi
  const loadFilteredCategories = useCallback(async () => {
    try {
      setLoading(true);
      let list: DanhMuc[] = [];

      if (debouncedSearch) {
        const { list: result } = await layTatCaDanhMuc({
          keyword: debouncedSearch,
          q: debouncedSearch,
        });
        list = result as DanhMuc[];
      } else {
        const { list: result } = await layTatCaDanhMuc();
        list = result as DanhMuc[];
      }

      // Luôn mặc định tập danh mục đang dùng = rỗng
      let usedCategoryIds = new Set<number>();

      // Thử lấy danh sách món (nếu lỗi -> giữ rỗng => kết quả lọc sẽ rỗng)
      try {
        const api: any = await import("../../api/mon-an-api");
        let menuItems: any[] = [];

        if (isStoreManager && storeId) {
          if (typeof api.layTatCaMonCuaHang === "function") {
            const { items } = await api.layTatCaMonCuaHang(storeId, 1, 1000);
            menuItems = items || [];
          } else if (typeof api.layTatCaMonAnTheoCuaHang === "function") {
            const { items } = await api.layTatCaMonAnTheoCuaHang(storeId, 1, 1000);
            menuItems = items || [];
          } else if (typeof api.layMonTrongCuaHang === "function") {
            const { items } = await api.layMonTrongCuaHang(storeId, 1, 1000);
            menuItems = items || [];
          } else if (typeof api.layTatCaMonAnChuan === "function") {
            // fallback: dùng danh sách món chuẩn nếu bạn đang ở DN
            const { items } = await api.layTatCaMonAnChuan(undefined, undefined, 1, 1000);
            menuItems = items || [];
          }
        } else if (typeof api.layTatCaMonAnChuan === "function") {
          const { items } = await api.layTatCaMonAnChuan(undefined, undefined, 1, 1000);
          menuItems = items || [];
        }

        usedCategoryIds = new Set(
          (menuItems || [])
            .map((m: any) => Number(m.id_danh_muc))
            .filter((x: any) => Number.isFinite(x))
        );
      } catch (e) {
        console.warn("Không thể lấy danh sách món để lọc danh mục:", e);
      }

      // Đọc cache localStorage (nếu có) để bổ sung
      try {
        const cache = localStorage.getItem("menu:usedCategoryIds");
        if (cache) {
          const arr = JSON.parse(cache) as number[];
          for (const x of arr || []) {
            const n = Number(x);
            if (Number.isFinite(n)) usedCategoryIds.add(n);
          }
        }
      } catch {}

      // Quan trọng: luôn lọc theo usedCategoryIds (kể cả khi rỗng -> ra rỗng)
      const listFiltered = list.filter((dm) =>
        usedCategoryIds.has(Number(dm.id_danh_muc))
      );

      const sorted = listFiltered.sort((a: any, b: any) => {
        const da = new Date(
          a.updated_at || a.ngay_cap_nhat || a.created_at || a.ngay_tao || "1970-01-01"
        ).getTime();
        const db = new Date(
          b.updated_at || b.ngay_cap_nhat || b.created_at || b.ngay_tao || "1970-01-01"
        ).getTime();
        return db - da;
      });

      setCategories(sorted);
    } catch (err) {
      console.error("Lỗi khi tải danh mục:", err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, isStoreManager, storeId]);

  // reset trang khi đổi search
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  // load lần đầu và khi thay đổi điều kiện
  useEffect(() => {
    loadFilteredCategories();
  }, [loadFilteredCategories]);

  // lắng nghe khi menu (món ăn) thay đổi để reload danh mục
  useEffect(() => {
    const handler = () => loadFilteredCategories();
    const storageHandler = (e: StorageEvent) => {
      if (e.key === "menuChanged") handler();
    };
    window.addEventListener("menu:changed", handler as EventListener);
    window.addEventListener("storage", storageHandler);
    return () => {
      window.removeEventListener("menu:changed", handler as EventListener);
      window.removeEventListener("storage", storageHandler);
    };
  }, [loadFilteredCategories]);

  // Lọc client-side theo từ khoá (nếu có)
  const filteredCategories = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.ten_danh_muc?.toLowerCase().includes(q) ||
        c.mo_ta?.toLowerCase().includes(q)
    );
  }, [categories, debouncedSearch]);

  const paginatedCategories = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredCategories.slice(start, end);
  }, [filteredCategories, page, rowsPerPage]);

  const handleDeleteClick = (id: number, ten: string) => {
    setSelectedId(id);
    setSelectedName(ten);
    setOpenConfirm(true);
  };

  // Hàm xác nhận xoá danh mục, sử dụng API xoaDanhMuc
  const handleConfirmDelete = async () => {
    if (!selectedId) return;
    try {
      await xoaDanhMuc(selectedId);
      enqueueSnackbar("Xoá danh mục thành công!", { variant: "success" });
      setCategories((prev) =>
        prev.filter((item) => item.id_danh_muc !== selectedId)
      );
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      console.error(
        "❌ Đã xảy ra lỗi khi xoá danh mục:",
        axiosError.response?.data || axiosError.message
      );
      enqueueSnackbar("Không thể xoá danh mục. Vui lòng thử lại!", {
        variant: "error",
      });
    }
    setOpenConfirm(false);
    setSelectedId(null);
    setSelectedName("");
  };

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6 w-full max-w-[1200px] mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Quản lý danh mục</h2>
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table
                className="w-full table-fixed text-gray-800 text-[15px] md:text-base"
              >
                <thead className="bg-gray-100 sticky top-0 z-10">
                  <tr>
                    <th className="w-16 px-5 py-3 font-semibold text-gray-700 text-center">
                      STT
                    </th>
                    <th className="w-36 px-5 py-3 font-semibold text-gray-700 text-left">
                      Mã Danh Mục
                    </th>
                    <th className="w-[28%] px-5 py-3 font-semibold text-gray-700 text-left">
                      Tên Danh Mục
                    </th>
                    <th className="w-[48%] px-5 py-3 font-semibold text-gray-700 text-left">
                      Mô tả
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-6 text-center text-gray-500"
                      >
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : paginatedCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-6 text-center text-gray-500"
                      >
                        Không có danh mục phù hợp
                      </td>
                    </tr>
                  ) : (
                    paginatedCategories.map((item, index) => (
                      <tr
                        key={item.id_danh_muc}
                        className="even:bg-gray-50 hover:bg-gray-100 transition-colors border-t border-gray-200"
                      >
                        <td className="px-5 py-3 text-center align-top">
                          {page * rowsPerPage + index + 1}
                        </td>
                        <td className="px-5 py-3 font-semibold align-top">
                          {item.id_danh_muc}
                        </td>
                        <td className="px-5 py-3 align-top">
                          {item.ten_danh_muc}
                        </td>
                        <td className="px-5 py-3 align-top whitespace-normal break-words">
                          {item.mo_ta}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Phân trang */}
          <div className="flex justify-end mt-4">
            <TablePagination
              component="div"
              count={filteredCategories.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 20, 50]}
              labelRowsPerPage="Số dòng mỗi trang"
              showFirstButton
              showLastButton
              sx={{
                ".MuiTablePagination-toolbar": {
                  minHeight: 56,
                  gap: 1,
                },
                ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                  { fontSize: 14 },
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
