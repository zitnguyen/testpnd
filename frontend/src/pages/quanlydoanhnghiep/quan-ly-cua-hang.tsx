import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import cuaHangApi, { type CuaHangDto } from "@/api/cua-hang-api";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";

type Row = {
  id: number;
  hinhAnh?: string; // base64 / url
  ten: string;
  diaChi: string;
  moTa: string;
  sdt: string;
};
// src/pages/quanlydoanhnghiep/quan-ly-cua-hang.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import SearchIcon from "@mui/icons-material/Search";
import NutThem from "@/components/admin/nut-them";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Alert,
  Snackbar,
} from "@mui/material";

export default function QuanLyCuaHang() {
  const emptyForm = {
    hinhAnh: "",
    ten: "",
    diaChi: "",
    moTa: "",
    sdt: "",
  };

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
  }>({ open: false, message: "" });

  const showSnackbar = (message: string) => {
    setSnackbar({ open: true, message });
  };

  const handleSnackbarClose = () => {
    setSnackbar((s) => ({ ...s, open: false }));
  };

  const [q, setQ] = useState("");
  const [data, setData] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [enterpriseId, setEnterpriseId] = useState<number | null>(null);

  // Modal Thêm
  const [open, setOpen] = useState(false);
  const [form, setForm] =
    useState<Pick<Row, keyof typeof emptyForm>>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Modal Sửa
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] =
    useState<Pick<Row, keyof typeof emptyForm>>(emptyForm);
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  // Helpers
  const fileToDataURL = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ""));
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });

  const pickImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: "add" | "edit"
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const b64 = await fileToDataURL(f);
    if (mode === "add") setForm((p) => ({ ...p, hinhAnh: b64 }));
    else setEditForm((p) => ({ ...p, hinhAnh: b64 }));
  };

  const validatePhone = (s: string) => /^0\d{9}$/.test(s.replace(/\s+/g, ""));

  const validate = (f: typeof form, setE: any) => {
    const e: Record<string, string> = {};
    if (!f.ten.trim()) e.ten = "Vui lòng nhập tên cửa hàng";
    if (!f.diaChi.trim()) e.diaChi = "Vui lòng nhập địa chỉ";
    if (!f.moTa.trim()) e.moTa = "Vui lòng nhập mô tả";
    if (!f.sdt.trim()) e.sdt = "Vui lòng nhập số điện thoại";
    else if (!validatePhone(f.sdt))
      e.sdt = "SĐT không hợp lệ (10 số, bắt đầu bằng 0)";
    setE(e);
    return Object.keys(e).length === 0;
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setForm(emptyForm);
    setErrors({});
  };

  const handleEditOpen = (row: Row) => {
    setEditingId(row.id);
    setEditForm({
      hinhAnh: row.hinhAnh || "",
      ten: row.ten,
      diaChi: row.diaChi,
      moTa: row.moTa,
      sdt: row.sdt,
    });
    setEditErrors({});
    setEditOpen(true);
  };
  const handleEditClose = () => {
    setEditOpen(false);
    setEditingId(null);
  };

  const ensureEnterpriseId = useCallback(async (): Promise<number | null> => {
    if (enterpriseId) return enterpriseId;
    try {
      // Ưu tiên lấy từ danh sách cửa hàng hiện có
      const listRes = await cuaHangApi.layTatCaCuaHangPhanTrang({ perPage: 1 });
      const items = listRes.data?.data?.data ?? [];
      if (items.length > 0 && items[0].id_doanh_nghiep) {
        setEnterpriseId(items[0].id_doanh_nghiep);
        return items[0].id_doanh_nghiep;
      }
    } catch {}
    try {
      // Fallback: dùng doanh-nghiep-api
      const id = await layIdDoanhNghiepDauTien();
      if (id) {
        setEnterpriseId(id);
        return id;
      }
    } catch {}
    return null;
  }, [enterpriseId]);

  const handleSubmit = async () => {
    console.log("handleSubmit called", form);
    if (!validate(form, setErrors)) return;
    setLoading(true);
    setApiError(null);
    try {
      const id_dn = await ensureEnterpriseId();
      if (!id_dn)
        throw new Error("Không xác định được doanh nghiệp để tạo cửa hàng");
      const basePayload = {
        id_doanh_nghiep: id_dn,
        ten_cua_hang: form.ten.trim(),
        dia_chi: form.diaChi.trim(),
        mo_ta: form.moTa.trim(),
        so_dien_thoai: form.sdt.trim(),
        active: true as const,
      };
      const img = form.hinhAnh || "";
      // Không gửi data URL dài vì BE giới hạn 500 ký tự cho hinh_dai_dien
      const payload =
        img && img.length <= 500 && !img.startsWith("data:")
          ? { ...basePayload, hinh_dai_dien: img }
          : basePayload;
      await cuaHangApi.taoCuaHang(payload as any);
      await loadData();
      handleClose();
      showSnackbar("Thêm cửa hàng thành công!");
    } catch (e: any) {
      setApiError(
        e?.response?.data?.message || e?.message || "Lỗi khi tạo cửa hàng"
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState<string | null>(null);

  const handleEditSave = async () => {
    console.log("handleEditSave called", editingId, editForm);
    if (editingId == null) return;
    if (!validate(editForm, setEditErrors)) return;
    setLoading(true);
    setApiError(null);
    try {
      const base = {
        ten_cua_hang: editForm.ten.trim(),
        dia_chi: editForm.diaChi.trim(),
        mo_ta: editForm.moTa.trim(),
        so_dien_thoai: editForm.sdt.trim(),
      };
      const img = editForm.hinhAnh || "";
      const payload =
        img && img.length <= 500 && !img.startsWith("data:")
          ? { ...base, hinh_dai_dien: img }
          : base;
      await cuaHangApi.capNhatCuaHang(editingId, payload as any);
      await loadData();
      handleEditClose();
      showSnackbar("Cập nhật cửa hàng thành công!");
    } catch (e: any) {
      setApiError(
        e?.response?.data?.message || e?.message || "Lỗi khi cập nhật cửa hàng"
      );
    } finally {
      setLoading(false);
    }
  };

  // Open the confirmation dialog (called from the delete button)
  const openDeleteDialog = (id: number, name?: string) => {
    setDeleteTargetId(id);
    setDeleteTargetName(name ?? null);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeleteTargetId(null);
    setDeleteTargetName(null);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTargetId == null) return closeDeleteDialog();
    setLoading(true);
    setApiError(null);
    try {
      await cuaHangApi.xoaCuaHang(deleteTargetId);
      await loadData();
      showSnackbar("Xóa cửa hàng thành công!");
      closeDeleteDialog();
    } catch (e: any) {
      setApiError(
        e?.response?.data?.message || e?.message || "Lỗi khi xóa cửa hàng"
      );
    } finally {
      setLoading(false);
    }
  };

  const mapToRow = (x: CuaHangDto): Row => ({
    id: x.id_cua_hang,
    hinhAnh: x.hinh_dai_dien || undefined,
    ten: x.ten_cua_hang,
    diaChi: x.dia_chi || "",
    moTa: x.mo_ta || "",
    sdt: x.so_dien_thoai || "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await cuaHangApi.layTatCaCuaHangPhanTrang({ perPage: 100 });
      const items: CuaHangDto[] = res.data?.data?.data ?? [];
      setData(items.map(mapToRow));
      if (items.length > 0) setEnterpriseId(items[0].id_doanh_nghiep);
    } catch (e: any) {
      setApiError(
        e?.response?.data?.message ||
          e?.message ||
          "Không thể tải danh sách cửa hàng"
      );
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRows = useMemo(() => {
    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .trim();
    const k = norm(q);
    if (!k) return data;
    return data.filter((r) =>
      [r.ten, r.diaChi, r.sdt, r.moTa].some((v) => norm(v).includes(k))
    );
  }, [q, data]);

  const ImageCell = ({ src }: { src?: string }) => (
    <div className="w-11 h-11 rounded-md overflow-hidden bg-gray-200 flex items-center justify-center">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        <span className="text-xs text-gray-500">No image</span>
      )}
    </div>
  );

  const UploadBox = ({
    value,
    onChange,
    id,
  }: {
    value?: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    id: string;
  }) => (
    <div className="border-2 border-dashed rounded-xl p-4 flex items-center justify-center bg-gray-50">
      <label
        htmlFor={id}
        className="w-full h-40 cursor-pointer flex flex-col items-center justify-center gap-2 text-gray-500"
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt="preview"
            className="h-36 object-contain rounded-md"
          />
        ) : (
          <>
            <span className="text-sm font-medium">
              Kéo & thả / nhấn để chọn hình, hoặc dán từ clipboard
            </span>
          </>
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onChange}
        />
      </label>
    </div>
  );

  return (
    <div className="w-full px-6 py-4">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Quản lý cửa hàng
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tổng: {filteredRows.length} cửa hàng
          </p>
        </div>
        <NutThem onClick={handleOpen} />
      </div>

      <form
        className="flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex items-center gap-2 flex-1">
          <div className="flex items-center text-gray-500">
            <SearchIcon fontSize="small" />
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm cửa hàng, địa chỉ, quản lý, SĐT..."
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400"
            aria-label="Tìm cửa hàng"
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
              <th className="px-4 py-3">Hình ảnh</th>
              <th className="px-4 py-3">Tên cửa hàng</th>
              <th className="px-4 py-3">Địa chỉ</th>
              <th className="px-4 py-3">Mô tả</th>
              <th className="px-4 py-3">Số điện thoại cửa hàng</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((r) => (
              <tr
                key={r.id}
                className="border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors"
              >
                <td className="px-4 py-3">
                  <ImageCell src={r.hinhAnh} />
                </td>
                <td className="px-4 py-4 font-medium">{r.ten}</td>
                <td className="px-4 py-4">{r.diaChi}</td>
                <td className="px-4 py-4">{r.moTa}</td>
                <td className="px-4 py-4">{r.sdt}</td>
                <td className="px-4 py-4">
                  <div className="flex justify-center gap-3">
                    <Button
                      variant="contained"
                      startIcon={<EditOutlinedIcon />}
                      sx={{
                        backgroundColor: "#00D5FF",
                        borderRadius: "8px",
                        textTransform: "none",
                        fontWeight: "bold",
                        "&:hover": { backgroundColor: "#00B5E0" },
                      }}
                      onClick={() => handleEditOpen(r)}
                    >
                      Sửa
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<DeleteOutlineIcon />}
                      sx={{
                        backgroundColor: "#FF3B30",
                        borderRadius: "8px",
                        textTransform: "none",
                        fontWeight: "bold",
                        "&:hover": { backgroundColor: "#e2342b" },
                      }}
                      onClick={() => openDeleteDialog(r.id, r.ten)}
                    >
                      Xóa
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  Không tìm thấy cửa hàng phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Thêm */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>Thêm cửa hàng</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {apiError && (
              <Alert severity="error" variant="outlined">
                {apiError}
              </Alert>
            )}
            <UploadBox
              id="upload-add"
              value={form.hinhAnh}
              onChange={(e) => pickImage(e, "add")}
            />
            <TextField
              label="Tên cửa hàng"
              value={form.ten}
              onChange={(e) => setForm((p) => ({ ...p, ten: e.target.value }))}
              error={!!errors.ten}
              helperText={errors.ten}
              fullWidth
            />
            <TextField
              label="Địa chỉ"
              value={form.diaChi}
              onChange={(e) =>
                setForm((p) => ({ ...p, diaChi: e.target.value }))
              }
              error={!!errors.diaChi}
              helperText={errors.diaChi}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={form.moTa}
              onChange={(e) => setForm((p) => ({ ...p, moTa: e.target.value }))}
              error={!!errors.moTa}
              helperText={errors.moTa}
              fullWidth
            />
            <TextField
              label="Số điện thoại cửa hàng"
              value={form.sdt}
              onChange={(e) => setForm((p) => ({ ...p, sdt: e.target.value }))}
              error={!!errors.sdt}
              helperText={errors.sdt}
              inputProps={{ inputMode: "tel" }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} variant="text" type="button">
            Hủy
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            variant="contained"
            sx={{
              backgroundColor: "#DE6604",
              fontWeight: "bold",
              textTransform: "none",
              "&:hover": { backgroundColor: "#c45500" },
            }}
            disabled={loading}
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
      {/* Delete confirmation dialog */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog} maxWidth="xs">
        <DialogTitle>Xác nhận xoá</DialogTitle>
        <DialogContent>
          <div className="py-2">
            Bạn có chắc muốn xoá cửa hàng "{deleteTargetName}"?
          </div>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDeleteDialog} variant="text" type="button">
            Hủy
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            color="error"
            type="button"
            disabled={loading}
          >
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sửa */}
      <Dialog open={editOpen} onClose={handleEditClose} fullWidth maxWidth="sm">
        <DialogTitle>Sửa cửa hàng</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {apiError && (
              <Alert severity="error" variant="outlined">
                {apiError}
              </Alert>
            )}
            <UploadBox
              id="upload-edit"
              value={editForm.hinhAnh}
              onChange={(e) => pickImage(e, "edit")}
            />
            <TextField
              label="Tên cửa hàng"
              value={editForm.ten}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, ten: e.target.value }))
              }
              error={!!editErrors.ten}
              helperText={editErrors.ten}
              fullWidth
            />
            <TextField
              label="Địa chỉ"
              value={editForm.diaChi}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, diaChi: e.target.value }))
              }
              error={!!editErrors.diaChi}
              helperText={editErrors.diaChi}
              fullWidth
            />
            <TextField
              label="Mô tả"
              value={editForm.moTa}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, moTa: e.target.value }))
              }
              error={!!editErrors.moTa}
              helperText={editErrors.moTa}
              fullWidth
            />
            <TextField
              label="Số điện thoại cửa hàng"
              value={editForm.sdt}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, sdt: e.target.value }))
              }
              error={!!editErrors.sdt}
              helperText={editErrors.sdt}
              inputProps={{ inputMode: "tel" }}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleEditClose} variant="text" type="button">
            Hủy
          </Button>
          <Button
            type="button"
            onClick={handleEditSave}
            variant="contained"
            sx={{
              backgroundColor: "#DE6604",
              fontWeight: "bold",
              textTransform: "none",
              "&:hover": { backgroundColor: "#c45500" },
            }}
            disabled={loading}
          >
            Lưu thay đổi
          </Button>
        </DialogActions>
      </Dialog>
      {/* Snackbar for success messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />
    </div>
  );
}
