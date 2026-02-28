import React, { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import CustomBreadcrumbs from "../../components/admin/duongdan/duong-dan-tuy-chinh";
import { xoaBan, layTatCaBan, taoBan, capNhatBan } from "../../api/ban-api";
import { useQuery } from "@tanstack/react-query";
import { BanAn } from "../../types/types";

import TableFormDialog from "./hop-thoai-ban-an";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

const defaultForm = {
  id_ban_an: "",
  ten_ban: "",
  url_qr: "",
  suc_chua: "",
  trang_thai: "",
};

function TableIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="7" width="14" height="6" rx="2" fill="#1976d2" />
      <rect x="7" y="3" width="6" height="14" rx="2" fill="#90caf9" />
    </svg>
  );
}

export default function QuanLyBanAn() {
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [formData, setFormData] = useState(defaultForm);
  const [page, setPage] = useState<number>(0);
  const [itemsPerPage, setitemsPerPage] = useState<number>(5);
  const [openConfirm, setOpenConfirm] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<BanAn | any>(null);
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [qrPreview, setQrPreview] = useState<{
    open: boolean;
    url?: string;
    title?: string;
  }>({ open: false });

  const cloud = {
    view: (url?: string) =>
      url?.includes("/upload/")
        ? url.replace("/upload/", "/upload/f_auto/")
        : url || "",
    thumb: (url?: string, w = 64) =>
      url?.includes("/upload/")
        ? url.replace("/upload/", `/upload/w_${w},f_auto/`)
        : url || "",
    download: (url?: string) =>
      url?.includes("/upload/")
        ? url.replace("/upload/", "/upload/fl_attachment,f_png/")
        : url || "",
  };

  const openAdd = () => {
    setFormData(defaultForm);
    setOpenDialog(true);
  };

  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["banAn", page, itemsPerPage, debouncedSearch, status],
    queryFn: () => layTatCaBan(page + 1, itemsPerPage, debouncedSearch, status),
  });

  const resp: any = data?.data ?? data;
  const tables = Array.isArray(resp?.data)
    ? resp.data
    : resp?.data?.data ?? resp?.data ?? [];
  const total =
    resp?.total ??
    resp?.data?.total ??
    (Array.isArray(tables) ? tables.length : 0);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  // Reset về trang đầu khi đổi trạng thái lọc
  useEffect(() => {
    setPage(0);
  }, [status]);
  // này sau phải sửa á
  // const handleSave = async (table: any) => {
  //     setOpenDialog(false);
  //     const id_cua_hang =
  //         Number(localStorage.getItem('id_cua_hang')) ||
  //         (() => {
  //             try {
  //                 const u = JSON.parse(localStorage.getItem('user') || '{}');
  //                 return Number(u?.cua_hang_id ?? u?.id_cua_hang);
  //             } catch { return undefined; }
  //         })();

  //     const payload = {
  //         ...table,
  //         suc_chua: Number(table.suc_chua),
  //         id_cua_hang,
  //     };
  //     try {
  //         if (formData?.id_ban_an) {
  //             console.log(payload);
  //             await capNhatBan(payload, Number(formData?.id_ban_an));
  //             refetch();
  //             toast.success("Sửa bàn thành công");
  //         } else {
  //             await taoBan(payload);
  //             refetch();
  //             toast.success("Thêm bàn thành công");
  //         }
  //     } catch (error: any) {
  //         if (error.response?.status === 422) {
  //             const detailsError = error?.response?.data?.details;
  //             Object.values(detailsError)?.slice(0, 1).forEach((item: any) => {
  //                 toast.error(item[0]);
  //                 return;
  //             });
  //         } else if (error.response?.status === 500) {
  //             toast.error("Lỗi server 500");
  //         } else {
  //             toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
  //         }
  //     };
  // }
  const handleSave = async (table: any) => {
    setOpenDialog(false);

    const payload = {
      ...table,
      suc_chua: Number(table.suc_chua),
      id_cua_hang: 1, // luôn mặc định 1
    };

    try {
      if (formData?.id_ban_an) {
        await capNhatBan(payload, Number(formData?.id_ban_an));
        refetch();
        toast.success("Sửa bàn thành công");
      } else {
        await taoBan(payload);
        refetch();
        toast.success("Thêm bàn thành công");
      }
    } catch (error: any) {
      if (error.response?.status === 422) {
        const detailsError = error?.response?.data?.details;
        Object.values(detailsError)
          ?.slice(0, 1)
          .forEach((item: any) => {
            toast.error(item[0]);
            return;
          });
      } else if (error.response?.status === 500) {
        toast.error("Lỗi server 500");
      } else {
        toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
      }
    }
  };

  const handleEdit = (data: any) => {
    setFormData(data);
    setOpenDialog(true);
  };

  const handleModelDelete = (table: BanAn) => {
    setSelectedItem(table);
    setOpenConfirm(true);
  };

  const handleClickDelete = async () => {
    try {
      await xoaBan(selectedItem);
      refetch();
      toast.success("Xóa bàn thành công");
    } catch (error: any) {
      if (error.response?.status === 500) {
        toast.error("Lỗi server 500");
      } else {
        toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
      }
    }
    setOpenConfirm(false);
  };

  useEffect(() => {
    if (!error) return;
    if (error?.response?.status === 500) {
      toast.error("Lỗi server 500: Vui lòng thử lại sau");
    } else {
      toast.error(error?.response?.data?.message || "Đã có lỗi xảy ra");
    }
  }, [error]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          <CustomBreadcrumbs children={{ item: "Danh sách bàn" }} />
        </h2>
        <button
          onClick={openAdd}
          className="bg-blue-600 text-white font-bold px-6 py-2 rounded-lg flex items-center gap-2 shadow-lg hover:bg-blue-700 transition-all"
        >
          <TableIcon /> Thêm
        </button>
      </div>

      {/* Search Layout */}
      <div className="mb-4 flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative min-w-[320px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              name="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Tìm kiếm bàn..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            {isFetching && (
              <span className="absolute right-2 top-2">
                <svg
                  className="animate-spin h-5 w-5 text-blue-500"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative min-w-[200px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
            </div>
            <select
              name="status"
              id="status"
              onChange={handleStatusChange}
              className="w-full pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:border-gray-400"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="trong">Trống</option>
              <option value="da_dat">Đã đặt</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-black rounded-lg">
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              {[
                "Mã bàn",
                "Tên Bàn",
                "URL QR",
                "Sức chứa",
                "Trạng thái",
                "Hành động",
              ].map((title, idx) => (
                <th
                  key={title}
                  className="px-4 py-3 text-center font-semibold text-black border-b border-black"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tables?.map((item: BanAn, index: number) => (
              <tr
                key={item.id_ban_an}
                className={`bg-white hover:bg-blue-50 transition-all ${
                  index < tables.length - 1 ? "border-b border-black" : ""
                }`}
              >
                <td className="px-4 py-3 text-center font-semibold text-black">
                  {item.id_ban_an}
                </td>
                <td className="px-4 py-3 text-center text-black">
                  {item.ten_ban}
                </td>
                <td className="px-4 py-3 text-center">
                  {item.url_ma_qr ? (
                    <div className="flex items-center justify-center gap-2">
                      {/* mở tab mới (không bị tải file) */}
                      <a
                        href={cloud.view(item.url_ma_qr)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                        title="Mở QR"
                      >
                        Mở
                      </a>

                      {/* copy link */}
                      <button
                        onClick={async () => {
                          await navigator.clipboard.writeText(
                            cloud.view(item.url_ma_qr)
                          );
                          toast.success("Đã sao chép link");
                        }}
                        className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                      >
                        Copy
                      </button>

                      {/* tải về (ép PNG) */}
                      <a
                        href={cloud.download(item.url_ma_qr)}
                        className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                      >
                        Tải
                      </a>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </td>

                <td className="px-4 py-3 text-center text-black">
                  {item.suc_chua}
                </td>
                <td
                  className={`px-4 py-3 text-center font-semibold ${
                    item.trang_thai === "trong"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {item.trang_thai == "trong" ? "Trống" : "Đã đặt"}
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleEdit(item)}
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
                          fill="#3b82f6"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleModelDelete(item)}
                      className="w-8 h-8 flex items-center justify-center bg-red-100 rounded-md hover:bg-red-200 transition-colors"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                      >
                        <path
                          fillRule="evenodd"
                          d="M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19c.9 0 1.652-.681 1.741-1.575l.66-6.6a.75.75 0 00-1.492-.15l-.66 6.6a.25.25 0 01-.249.225H5.405a.25.25 0 01-.25-.225l-.659-6.6z"
                          fill="#ef4444"
                        />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4 px-4 py-3 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700">Hiển thị</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setitemsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm text-gray-700">
            trên tổng số {total} bản ghi
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trước
          </button>

          <div className="flex items-center gap-1">
            {Array.from(
              { length: Math.ceil((total || 0) / itemsPerPage) },
              (_, i) => {
                const pageNumber = i + 1;
                const currentPageDisplay = page + 1;
                if (
                  pageNumber === 1 ||
                  pageNumber ===
                    Math.ceil((data?.data?.total || 0) / itemsPerPage) ||
                  (pageNumber >= currentPageDisplay - 1 &&
                    pageNumber <= currentPageDisplay + 1)
                ) {
                  return (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`px-3 py-1 text-sm border rounded ${
                        page === i
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                } else if (
                  pageNumber === currentPageDisplay - 2 ||
                  pageNumber === currentPageDisplay + 2
                ) {
                  return (
                    <span key={i} className="px-2 text-gray-400">
                      ...
                    </span>
                  );
                }
                return null;
              }
            )}
          </div>

          <button
            onClick={() =>
              setPage(
                Math.min(Math.ceil((total || 0) / itemsPerPage) - 1, page + 1)
              )
            }
            disabled={page >= Math.ceil((total || 0) / itemsPerPage) - 1}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sau
          </button>
        </div>
      </div>

      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle>Xác nhận xoá</DialogTitle>
        <DialogContent>
          <p>
            Bạn có chắc chắn muốn xoá bàn{" "}
            <strong>{selectedItem?.ten_ban}</strong> không?
          </p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)}>Huỷ</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              handleClickDelete();
            }}
          >
            Xoá
          </Button>
        </DialogActions>
      </Dialog>

      <TableFormDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onSave={handleSave}
        initialData={formData}
      />
    </div>
  );
}
