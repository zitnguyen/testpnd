import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  TablePagination,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "notistack";
import { useDebounce } from "use-debounce";
import { useAuth } from "@/contexts/AuthProvider";
import {
  layDanhSachMonPhu,
  taoMonPhu,
  capNhatMonPhu,
  xoaMonPhu,
} from "@/api/mon-phu-api";
import { layTatCaMonAnChuan, ganMonPhu } from "@/api/mon-an-api";
import { layMonPhuTheoId } from "@/api/mon-phu-api";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";

// ==== Kiểu dữ liệu phẳng, hợp lệ ====
export interface MonKem {
  id: number; // maps to id_mon_phu
  ten: string; // maps to ten_tuy_chon
  phu_thu?: number; // maps to gia_tuy_chon
  hien_thi?: boolean; // maps to active
}

export default function QuanLyMonKem() {
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const role = Number(user?.id_vai_tro ?? 0);
  const readOnly = !(role === 4 || role === 6); // cho phép 4/6 chỉnh sửa
  const [enterpriseId, setEnterpriseId] = useState<number | null>(
    (user as any)?.id_doanh_nghiep ?? null
  );

  // Effective enterprise ID used everywhere (either selected enterpriseId or user's bound DN)
  const effectiveEnterprise =
    enterpriseId ?? (user as any)?.id_doanh_nghiep ?? null;

  // ====== State danh sách + tìm kiếm + phân trang ======
  const [loading, setLoading] = useState(false);
  const [monKemList, setMonKemList] = useState<MonKem[]>([]);
  const [q, setQ] = useState("");
  const [qDebounced] = useDebounce(q.trim().toLowerCase(), 300);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // ====== Dialog thêm/sửa ======
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [ten, setTen] = useState("");
  const [phuThu, setPhuThu] = useState<string>(""); // giữ string để dễ nhập
  const [hienThi, setHienThi] = useState(true);
  const [
    /* legacyMonAnId */
  ] = useState<number | null>(null); // giữ placeholder để tránh lỗi tham chiếu cũ

  // ====== Khối chọn món chính áp dụng ======
  const [openDishPicker, setOpenDishPicker] = useState(false);
  const [loadingDishes, setLoadingDishes] = useState(false);
  const [dishOptions, setDishOptions] = useState<{ id: number; ten: string }[]>(
    []
  );
  const [selectedDishIds, setSelectedDishIds] = useState<number[]>([]);
  const [dishSearch, setDishSearch] = useState("");
  const [dishSearchDebounced] = useDebounce(dishSearch.trim(), 300);

  // ====== Dialog xác nhận xoá ======
  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // (Bỏ phần "Đang áp dụng cho" ngoài trang chính)

  // Lấy enterpriseId nếu user không có sẵn
  useEffect(() => {
    const ensureEnterprise = async () => {
      if (enterpriseId) return;
      try {
        const id = await layIdDoanhNghiepDauTien();
        if (id) setEnterpriseId(id);
      } catch {}
    };
    ensureEnterprise();
  }, [enterpriseId]);

  // ====== Load dữ liệu (server-side) ======
  useEffect(() => {
    (async () => {
      // Nếu chưa xác định doanh nghiệp, chờ để tránh 403/flicker.
      if (!effectiveEnterprise) return;

      setLoading(true);
      try {
        const res = await layDanhSachMonPhu({
          page: page + 1,
          perPage: rowsPerPage,
          search: qDebounced || undefined,
          id_doanh_nghiep: effectiveEnterprise ?? undefined,
          active: 1,
        });
        const items = res?.data?.data || [];
        const mapped: MonKem[] = (items as any[]).map((it) => ({
          id: Number(it.id_mon_phu),
          ten: String(it.ten_tuy_chon || ""),
          phu_thu: Number(it.gia_tuy_chon || 0),
          hien_thi: !!it.active,
        }));
        setMonKemList(mapped);
        setTotalItems(Number(res?.data?.total ?? mapped.length));
      } catch (e) {
        console.error("Lỗi tải danh sách món kèm:", e);
        setMonKemList([]);
        setTotalItems(0);
      } finally {
        setLoading(false);
      }
    })();
  }, [page, rowsPerPage, qDebounced, enterpriseId, effectiveEnterprise]);

  // (Đã bỏ chức năng gắn vào món ăn)

  // ====== Lọc & sắp xếp (tên ASC) ======
  // Server-side paging; view == list hiện tại, paged == monKemList
  const view = useMemo(() => monKemList, [monKemList]);
  const paged = useMemo(() => monKemList, [monKemList]);

  // Nạp danh sách món chính khi mở popup chọn hoặc khi tìm kiếm đổi
  useEffect(() => {
    if (!openDishPicker) return;
    (async () => {
      setLoadingDishes(true);
      try {
        const { items } = await layTatCaMonAnChuan(
          dishSearchDebounced || undefined,
          undefined,
          1,
          200
        );
        const mapped = (items || [])
          .map((m: any) => ({
            id: Number(m.id_mon_an || m.id),
            ten: String(m.ten_mon_an || m.ten || ""),
          }))
          .filter((x: any) => x.id && x.ten);
        setDishOptions(mapped);
      } catch (e) {
        setDishOptions([]);
      } finally {
        setLoadingDishes(false);
      }
    })();
  }, [openDishPicker, dishSearchDebounced]);

  // ====== Dialog hành vi ======
  const handleOpen = (id?: number) => {
    if (readOnly) return;
    setOpen(true);
    if (id) {
      const found = monKemList.find((m) => m.id === id)!;
      setEditId(id);
      setTen(found.ten);
      setPhuThu(String(found.phu_thu ?? 0));
      setHienThi(found.hien_thi ?? true);
      setSelectedDishIds([]);
      // Tải ngược danh sách món đang dùng để hiện sẵn khi sửa
      (async () => {
        try {
          const res = await layMonPhuTheoId(id);
          const data = (res?.data || res) as any;
          const monAns = (data?.mon_ans || []) as any[];
          const ids = monAns
            .map((m) => Number(m.id_mon_an || m.id))
            .filter((x) => !!x);
          setSelectedDishIds(ids);
          // Bảo đảm dishOptions có tên các món đã gán để hiển thị đẹp
          if (monAns.length) {
            setDishOptions((prev) => {
              const map = new Map(prev.map((d) => [d.id, d]));
              monAns.forEach((m: any) => {
                const idv = Number(m.id_mon_an || m.id);
                const tenv = String(m.ten_mon_an || m.ten || "");
                if (idv && tenv && !map.has(idv)) {
                  map.set(idv, { id: idv, ten: tenv });
                }
              });
              return Array.from(map.values());
            });
          }
        } catch {}
      })();
    } else {
      setEditId(null);
      setTen("");
      setPhuThu("");
      setHienThi(true);
      setSelectedDishIds([]);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setEditId(null);
    setTen("");
    setPhuThu("");
    setHienThi(true);
    setSelectedDishIds([]);
  };

  const handleSave = async () => {
    const tenTrim = ten.trim();
    const phu = Number(phuThu || 0);

    if (!tenTrim) {
      enqueueSnackbar("Vui lòng nhập tên món kèm", { variant: "warning" });
      return;
    }
    if (Number.isNaN(phu) || phu < 0) {
      enqueueSnackbar("Phụ thu không hợp lệ", { variant: "warning" });
      return;
    }
    // chặn trùng tên (không phân biệt hoa/thường, trim)
    const exists = monKemList.some(
      (m) =>
        m.ten.trim().toLowerCase() === tenTrim.toLowerCase() && m.id !== editId
    );
    if (exists) {
      enqueueSnackbar("Tên món kèm đã tồn tại", { variant: "error" });
      return;
    }

    try {
      // Backend sẽ tự gắn doanh nghiệp theo user đăng nhập; không cần gửi id_doanh_nghiep

      if (editId) {
        await capNhatMonPhu(editId, {
          ten_tuy_chon: tenTrim,
          gia_tuy_chon: phu,
          active: hienThi ? 1 : 0,
        });
        enqueueSnackbar("Đã cập nhật món kèm", { variant: "success" });
        // Gán món kèm này vào các món chính đã chọn (dùng pivot), KHÔNG tạo bản ghi trùng
        if (selectedDishIds.length) {
          for (const dishId of selectedDishIds) {
            try {
              await ganMonPhu(dishId, [editId]);
            } catch {}
          }
        }
      } else {
        // Bắt buộc chọn ít nhất 1 món chính để áp dụng
        if (selectedDishIds.length === 0) {
          enqueueSnackbar("Vui lòng chọn ít nhất 1 món chính áp dụng", {
            variant: "warning",
          });
          return;
        }
        // Tạo duy nhất 1 món kèm đại diện; ưu tiên không gắn trực tiếp, fallback gắn vào món đầu nếu BE yêu cầu
        let res: any;
        try {
          res = await taoMonPhu({
            ten_tuy_chon: tenTrim,
            gia_tuy_chon: phu,
            active: hienThi ? 1 : 0,
          });
        } catch (err: any) {
          // Fallback nếu BE yêu cầu id_mon_an không được null
          const primary = selectedDishIds[0];
          res = await taoMonPhu({
            ten_tuy_chon: tenTrim,
            gia_tuy_chon: phu,
            active: hienThi ? 1 : 0,
            id_mon_an: primary,
          });
        }
        enqueueSnackbar("Đã thêm món kèm", { variant: "success" });
        // Lấy id món kèm vừa tạo và gán vào N món chính qua pivot
        try {
          const created = (res?.data || res) as any;
          const newAddonId =
            created?.id_mon_phu || created?.data?.id_mon_phu || created?.id;
          if (newAddonId) {
            for (const dishId of selectedDishIds) {
              try {
                await ganMonPhu(dishId, [Number(newAddonId)]);
              } catch {}
            }
          }
        } catch {}
      }
      // reload list (stay on current page)
      const res = await layDanhSachMonPhu({
        page: page + 1,
        perPage: rowsPerPage,
        search: qDebounced || undefined,
        id_doanh_nghiep: effectiveEnterprise ?? undefined,
        active: 1,
      });
      const items = res?.data?.data || [];
      const mapped: MonKem[] = (items as any[]).map((it) => ({
        id: Number(it.id_mon_phu),
        ten: String(it.ten_tuy_chon || ""),
        phu_thu: Number(it.gia_tuy_chon || 0),
        hien_thi: !!it.active,
      }));
      setMonKemList(mapped);
      setTotalItems(Number(res?.data?.total ?? mapped.length));
      handleClose();
    } catch (e: any) {
      const details = e?.response?.data?.details as
        | Record<string, string[]>
        | undefined;
      const detailVals =
        details && typeof details === "object"
          ? Object.values(details)
          : undefined;
      const firstDetail =
        Array.isArray(detailVals) && detailVals.length > 0
          ? detailVals[0]?.[0]
          : undefined;
      const msg =
        firstDetail || e?.response?.data?.message || "Không thể lưu món kèm";
      enqueueSnackbar(String(msg), { variant: "error" });
    }
  };

  const askDelete = (id: number) => {
    if (readOnly) return;
    setDeleteId(id);
    setOpenConfirm(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const detail = (await xoaMonPhu(deleteId, { force: 1 })) as any;
      // reload list current page (if empty reduce page)
      const nextPage = page;
      const res = await layDanhSachMonPhu({
        page: nextPage + 1,
        perPage: rowsPerPage,
        search: qDebounced || undefined,
        id_doanh_nghiep: enterpriseId ?? undefined,
        active: 1,
      });
      const items = res?.data?.data || [];
      const mapped: MonKem[] = (items as any[]).map((it) => ({
        id: Number(it.id_mon_phu),
        ten: String(it.ten_tuy_chon || ""),
        phu_thu: Number(it.gia_tuy_chon || 0),
        hien_thi: !!it.active,
      }));
      setMonKemList(mapped);
      setTotalItems(Number(res?.data?.total ?? mapped.length));
      const count = detail?.data?.so_mon_an_da_go ?? detail?.so_mon_an_da_go;
      if (typeof count === "number") {
        enqueueSnackbar(`Đã xoá món kèm và gỡ khỏi ${count} món ăn`, {
          variant: "success",
        });
      } else {
        enqueueSnackbar("Đã xoá món kèm", { variant: "success" });
      }
    } catch (e: any) {
      const msg = e?.response?.data?.message || "Không thể xoá món kèm";
      enqueueSnackbar(msg, { variant: "error" });
    } finally {
      setOpenConfirm(false);
      setDeleteId(null);
    }
  };

  // ====== UI ======
  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold">Quản lý món kèm</h2>

        <div className="flex items-center gap-2">
          <TextField
            size="small"
            placeholder="Tìm theo tên…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
            disabled={readOnly}
          >
            Thêm món kèm
          </Button>
        </div>
      </div>

      <div className="border rounded-xl overflow-hidden">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width={80}>STT</TableCell>
              <TableCell>Tên món kèm</TableCell>
              <TableCell width={160} align="right">
                Phụ thu
              </TableCell>
              <TableCell width={140} align="center">
                Hiển thị
              </TableCell>
              <TableCell width={140} align="right">
                Hành động
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!loading &&
              paged.map((mon, idx) => (
                <TableRow key={mon.id} hover>
                  <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell>{mon.ten}</TableCell>
                  <TableCell align="right">
                    {(mon.phu_thu ?? 0).toLocaleString("vi-VN")} đ
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={!!mon.hien_thi} disabled />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="primary"
                      onClick={() => handleOpen(mon.id)}
                      disabled={readOnly}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => askDelete(mon.id)}
                      disabled={readOnly}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            {!loading && paged.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  align="center"
                  style={{ padding: "24px" }}
                >
                  Không có dữ liệu
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <div className="flex justify-end">
          <TablePagination
            component="div"
            count={totalItems}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage="Số dòng mỗi trang"
          />
        </div>
      </div>
      {/* Bỏ dialog nơi áp dụng theo yêu cầu */}

      {/* Dialog thêm/sửa */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{editId ? "Sửa món kèm" : "Thêm món kèm"}</DialogTitle>
        <DialogContent dividers>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <TextField
              label="Tên món kèm"
              value={ten}
              onChange={(e) => setTen(e.target.value)}
              autoFocus
              fullWidth
            />
            <TextField
              label="Phụ thu (VND)"
              type="number"
              inputProps={{ min: 0, step: 1000 }}
              value={phuThu}
              onChange={(e) => setPhuThu(e.target.value)}
              fullWidth
            />
            {/* Khối chọn món chính áp dụng cho món kèm */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Món chính áp dụng</span>
                <Button
                  size="small"
                  onClick={async () => {
                    setOpenDishPicker(true);
                    // dữ liệu sẽ được nạp theo dishSearchDebounced bên dưới
                  }}
                >
                  Chọn món chính
                </Button>
              </div>
              {/* Bỏ hiển thị danh sách món đã chọn + thùng rác. Giữ nút Chọn món chính để chỉnh sửa. */}
              {selectedDishIds.length > 0 ? (
                <div className="text-sm text-gray-600">
                  Đã chọn {selectedDishIds.length} món
                </div>
              ) : (
                <div className="text-sm text-gray-500">Chưa chọn món nào</div>
              )}
            </div>
            <div className="md:col-span-2">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={hienThi}
                    onChange={(e) => setHienThi(e.target.checked)}
                  />
                }
                label="Hiển thị cho khách"
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Hủy</Button>
          <Button onClick={handleSave} variant="contained">
            {editId ? "Lưu" : "Thêm"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog chọn món chính */}
      <Dialog
        open={openDishPicker}
        onClose={() => setOpenDishPicker(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Chọn món chính</DialogTitle>
        <DialogContent dividers>
          <div className="mb-3">
            <TextField
              size="small"
              fullWidth
              placeholder="Tìm món theo tên…"
              value={dishSearch}
              onChange={(e) => setDishSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </div>
          <div className="max-h-[60vh] overflow-auto">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={40}></TableCell>
                  <TableCell>Tên món</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loadingDishes && (
                  <TableRow>
                    <TableCell colSpan={2}>Đang tải…</TableCell>
                  </TableRow>
                )}
                {!loadingDishes &&
                  dishOptions.map((d) => (
                    <TableRow key={d.id} hover>
                      <TableCell>
                        <Checkbox
                          checked={selectedDishIds.includes(d.id)}
                          onChange={() =>
                            setSelectedDishIds((s) =>
                              s.includes(d.id)
                                ? s.filter((x) => x !== d.id)
                                : [...s, d.id]
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>{d.ten}</TableCell>
                    </TableRow>
                  ))}
                {!loadingDishes && dishOptions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={2}>Không có món</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDishPicker(false)}>Đóng</Button>
          <Button onClick={() => setOpenDishPicker(false)} variant="contained">
            Chọn
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog xác nhận xoá */}
      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Xoá món kèm?</DialogTitle>
        <DialogContent dividers>
          Hành động này không thể hoàn tác.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)}>Hủy</Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Xoá
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
