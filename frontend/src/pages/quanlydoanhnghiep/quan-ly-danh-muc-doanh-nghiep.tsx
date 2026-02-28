import { useAuth } from "@/contexts/AuthProvider";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { enqueueSnackbar } from "notistack";
import {
  DanhMucDto,
  layTatCaDanhMuc,
  timKiemDanhMuc,
  taoDanhMuc,
  capNhatDanhMuc,
  xoaDanhMuc,
} from "@/api/danh-muc-api";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  TablePagination,
} from "@mui/material";

import AddButton from "@/components/admin/nut-them";
import EditButton from "@/components/admin/nut-cap-nhat";
import DeleteButton from "@/components/admin/nut-xoa";
import ConfirmDeleteDialog from "@/components/admin/hop-thoai-xac-nhan-xoa";

export default function QuanLyDanhMucDoanhNghiep() {
  const { user } = useAuth();
  const isDoanhNghiep = user?.id_vai_tro === 4 || user?.id_vai_tro === 6;

  const [q, setQ] = useState("");
  const [debouncedQ] = useDebounce(q.trim(), 300);
  const [data, setData] = useState<DanhMucDto[]>([]);
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);
  const [enterpriseId, setEnterpriseId] = useState<number | null>(
    (user as any)?.id_doanh_nghiep ?? null
  );

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [ten, setTen] = useState("");
  const [moTa, setMoTa] = useState("");
  const [busy, setBusy] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState<DanhMucDto | null>(null);

  useEffect(() => {
    const load = async () => {
      const filter = enterpriseId
        ? { id_doanh_nghiep: enterpriseId }
        : undefined;
      const list = debouncedQ
        ? (await timKiemDanhMuc(debouncedQ, filter)).list
        : (await layTatCaDanhMuc(filter)).list;
      list.sort(
        (a, b) =>
          new Date(b.updated_at || b.created_at || "1970").getTime() -
          new Date(a.updated_at || a.created_at || "1970").getTime()
      );
      setData(list);
      setPage(0);
    };
    load();
  }, [debouncedQ, enterpriseId]);

  useEffect(() => {
    const ensure = async () => {
      if (enterpriseId) return;
      try {
        const id = await layIdDoanhNghiepDauTien();
        if (id) setEnterpriseId(id);
      } catch {}
    };
    ensure();
  }, [enterpriseId]);

  const view = useMemo(() => {
    const start = page * rpp;
    return data.slice(start, start + rpp);
  }, [data, page, rpp]);

  const openAdd = () => {
    setIsEdit(false);
    setEditId(null);
    setTen("");
    setMoTa("");
    setOpen(true);
  };
  const openEdit = (row: DanhMucDto) => {
    setIsEdit(true);
    setEditId(row.id_danh_muc);
    setTen(row.ten_danh_muc);
    setMoTa(row.mo_ta ?? "");
    setOpen(true);
  };

  const save = async () => {
    if (!isDoanhNghiep) {
      enqueueSnackbar("Bạn không có quyền thực hiện thao tác này.", {
        variant: "warning",
      });
      return;
    }
    if (!ten.trim()) return;
    setBusy(true);
    try {
      let id_dn = enterpriseId ?? (user as any)?.id_doanh_nghiep ?? null;
      if (!id_dn) {
        try {
          const id = await layIdDoanhNghiepDauTien();
          if (id) {
            id_dn = id;
            setEnterpriseId(id_dn);
          }
        } catch {}
      }
      if (!id_dn)
        throw new Error("Không xác định được doanh nghiệp để lưu danh mục");

      if (isEdit && editId) {
        // Không gửi id_doanh_nghiep khi cập nhật để tránh 403 do kiểm tra chuyển DN
        await capNhatDanhMuc(editId, {
          ten_danh_muc: ten.trim(),
          mo_ta: moTa.trim(),
        });
        enqueueSnackbar("Cập nhật danh mục thành công!", {
          variant: "success",
        });
      } else {
        await taoDanhMuc({
          ten_danh_muc: ten.trim(),
          mo_ta: moTa.trim(),
          id_doanh_nghiep: id_dn,
        });
        enqueueSnackbar("Thêm danh mục thành công!", { variant: "success" });
      }

      const s = (await layTatCaDanhMuc({ id_doanh_nghiep: id_dn })).list;
      setData(s);
      setOpen(false);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || "Lỗi", {
        variant: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const openDelete = (row: DanhMucDto) => {
    setToDelete(row);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await xoaDanhMuc(toDelete.id_danh_muc);
      setData((prev) =>
        prev.filter((x) => x.id_danh_muc !== toDelete.id_danh_muc)
      );
      enqueueSnackbar("Xoá danh mục thành công!", { variant: "success" });
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || "Xoá thất bại", {
        variant: "error",
      });
    } finally {
      setConfirmOpen(false);
      setToDelete(null);
    }
  };

  return (
    <div className="w-full px-6 py-4">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Quản lý danh mục
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tổng: {data.length} danh mục
          </p>
        </div>
        {isDoanhNghiep && <AddButton onClick={openAdd} />}
      </div>

      <form
        className="flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex items-center gap-2 flex-1">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm danh mục..."
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400 px-2"
            aria-label="Tìm danh mục"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg text-white font-semibold bg-[#DE6604] hover:bg-[#c45500] focus:outline-none focus:ring-2 focus:ring-[#DE6604]/30 transition"
        >
          Tìm kiếm
        </button>
      </form>

      <div className="mt-4 border rounded-xl overflow-hidden bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="px-4 py-3">STT</th>
              <th className="px-4 py-3">Mã danh mục</th>
              <th className="px-4 py-3">Tên danh mục</th>
              <th className="px-4 py-3">Mô tả</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {view.map((r, idx) => (
              <tr
                key={r.id_danh_muc}
                className="border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors"
              >
                <td className="px-4 py-3">{page * rpp + idx + 1}</td>
                <td className="px-4 py-3 font-semibold">{r.id_danh_muc}</td>
                <td className="px-4 py-3">{r.ten_danh_muc}</td>
                <td className="px-4 py-3">{r.mo_ta}</td>
                <td className="px-4 py-3">
                  {isDoanhNghiep ? (
                    <div className="flex justify-center gap-3">
                      <div
                        className="cursor-pointer"
                        onClick={() => openEdit(r)}
                      >
                        <EditButton />
                      </div>
                      <div
                        className="cursor-pointer"
                        onClick={() => openDelete(r)}
                      >
                        <DeleteButton />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">-</div>
                  )}
                </td>
              </tr>
            ))}
            {view.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Không tìm thấy danh mục phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end mt-4">
        <TablePagination
          component="div"
          count={data.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rpp}
          onRowsPerPageChange={(e) => {
            setRpp(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 20, 50]}
          labelRowsPerPage="Số dòng mỗi trang"
        />
      </div>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{isEdit ? "Sửa danh mục" : "Thêm danh mục"}</DialogTitle>
        <DialogContent>
          <TextField
            label="Tên danh mục"
            fullWidth
            value={ten}
            onChange={(e) => setTen(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            label="Mô tả"
            fullWidth
            value={moTa}
            onChange={(e) => setMoTa(e.target.value)}
            margin="normal"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} disabled={busy} variant="text">
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={save}
            disabled={busy || !ten.trim()}
            sx={{
              backgroundColor: "#DE6604",
              fontWeight: "bold",
              textTransform: "none",
              "&:hover": { backgroundColor: "#c45500" },
            }}
          >
            {busy ? "Đang lưu..." : "Lưu"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDeleteDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
        ten={toDelete?.ten_danh_muc || ""}
        loai="danh mục"
      />
    </div>
  );
}
