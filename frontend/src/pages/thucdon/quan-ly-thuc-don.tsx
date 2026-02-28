import AddButton from "../../components/admin/nut-them";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconButton,
  Switch,
  Menu as MuiMenu,
  MenuItem,
  TablePagination,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Chip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PhotoIcon from "@mui/icons-material/Photo";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  layTatCaMonAnChuan,
  capNhatTrangThaiMonAn,
  xoaMonAn,
  layMonAnCuaHangTheoMapping,
  nhanMonVeCuaHang,
  xoaMonKhoiCuaHang,
} from "../../api/mon-an-api";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import ImageDialog from "../../components/admin/hop-thoai-hinh-anh";
import ThongTinDialog from "../../components/admin/hop-thoai-thong-tin";
import ConfirmDeleteDialog from "../../components/admin/hop-thoai-xac-nhan-xoa";
import { enqueueSnackbar } from "notistack";
import { useAuth } from "@/contexts/AuthProvider";

// Addon từ BE (mon_phu)
type AddonItem = {
  id_mon_phu: number;
  ten_tuy_chon: string;
  gia_tuy_chon?: number;
};

interface MenuItemType {
  id_mon_an: number;
  ten_mon_an: string;
  mo_ta: string;
  gia: number | string;
  url_hinh: string;
  kha_dung: boolean | number;
  id_danh_muc: number;
  id_cua_hang?: number;
  ngay_tao?: string;
  ngay_cap_nhat?: string;
  created_at?: string;
  updated_at?: string;
  hienthi?: boolean | number;
  danh_muc?: { id_danh_muc?: number; ten_danh_muc?: string };
  mon_phus?: AddonItem[];
}

export default function QuanLyThucDon() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = Number(user?.id_vai_tro ?? 0);
  const storeId = Number(user?.id_cua_hang ?? 0);
  const isStoreManager = role === 2;

  const [menus, setMenus] = useState<MenuItemType[]>([]);
  const [addonsByDish, setAddonsByDish] = useState<Record<number, AddonItem[]>>(
    {}
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const { searchQuery } = useSearch();
  const [debouncedSearch] = useDebounce(searchQuery.trim(), 400);

  // popup menu
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuId, setMenuId] = useState<number | null>(null);

  // dialogs
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    id_mon_an: number;
    ten: string;
    url: string;
  }>({ id_mon_an: 0, ten: "", url: "" });
  const [openInfoDialog, setOpenInfoDialog] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState<MenuItemType | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMonAn, setSelectedMonAn] = useState<MenuItemType | null>(null);

  // ===== XEM món kèm: dialog chỉ xem =====
  const [openAddonView, setOpenAddonView] = useState(false);
  const [viewDishId, setViewDishId] = useState<number | null>(null);

  // Không dùng mock nữa; sẽ hiển thị món kèm thật từ BE theo từng món

  const handleInfoSaved = (u: any) =>
    setMenus((prev) => {
      const next = prev.map((m) =>
        m.id_mon_an === u.id_mon_an ? { ...m, ...u } : m
      );
      updateUsedCategoryIds(next);
      return next;
    });

  const loadMenus = async () => {
    try {
      if (isStoreManager && storeId) {
        // Quản lý cửa hàng: lấy danh sách món theo mapping store
        const res = await layMonAnCuaHangTheoMapping(storeId);
        const list = (Array.isArray(res?.data) ? res.data : []) as any[];
        // Áp dụng search phía client nếu có
        const filtered = debouncedSearch
          ? list.filter(
              (it) =>
                (it.ten_mon_an || "")
                  .toLowerCase()
                  .includes(debouncedSearch.toLowerCase()) ||
                (it.mo_ta || "")
                  .toLowerCase()
                  .includes(debouncedSearch.toLowerCase())
            )
          : list;
        setMenus(filtered as any);
        setTotalItems(filtered.length);
      } else {
        // Doanh nghiệp/quản trị: lấy danh sách món của DN
        const { items, total } = await layTatCaMonAnChuan(
          debouncedSearch || undefined,
          undefined,
          currentPage,
          rowsPerPage
        );
        setMenus((items || []) as any);
        setTotalItems(total || (items || []).length || 0);
      }

      // Ghép addon thật từ BE nếu có
      setAddonsByDish((prev) => {
        const next = { ...prev } as Record<number, AddonItem[]>;
        const source =
          (isStoreManager && storeId ? (menus as any) : (menus as any)) || [];
        (source || []).forEach((it: any) => {
          next[it.id_mon_an] = (it.mon_phus || []) as AddonItem[];
        });
        return next;
      });
    } catch (err) {
      console.error("Lỗi khi tải menu:", err);
      setMenus([]);
      setTotalItems(0);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);
  useEffect(() => {
    loadMenus(); /* eslint-disable-line */
  }, [currentPage, debouncedSearch]);

  const handleToggle = (id_mon_an: number) => {
    const currentItem = menus.find((i) => i.id_mon_an === id_mon_an);
    if (!currentItem) return;
    const newStatus = !!!currentItem.kha_dung;

    capNhatTrangThaiMonAn(id_mon_an, newStatus)
      .then(() => {
        setMenus((prev) =>
          prev.map((it) =>
            it.id_mon_an === id_mon_an ? { ...it, kha_dung: newStatus } : it
          )
        );
      })
      .catch(() =>
        enqueueSnackbar("Cập nhật trạng thái thất bại", { variant: "error" })
      );
  };

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, id: number) => {
    setAnchorEl(e.currentTarget);
    setMenuId(id);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuId(null);
  };

  const handleImageOpen = (ten: string, url: string) => {
    setSelectedImage({ ten, url, id_mon_an: menuId || 0 });
    setOpenImageDialog(true);
    handleMenuClose();
  };

  const handleDeleteMonAn = async (id: number) => {
    try {
      await xoaMonAn(id);
      enqueueSnackbar("Xóa món ăn thành công", { variant: "success" });
      setMenus((prev) => {
        const next = prev.filter((m) => m.id_mon_an !== id);
        updateUsedCategoryIds(next);
        return next;
      });
      notifyMenuChanged();
    } catch {
      enqueueSnackbar("Xóa món ăn thất bại", { variant: "error" });
    }
  };

  // Xóa món khỏi cửa hàng (role 2): gỡ mapping
  const handleRemoveFromStore = async (id_mon_an: number) => {
    if (!isStoreManager || !storeId) return;
    try {
      await xoaMonKhoiCuaHang(storeId, id_mon_an);
      enqueueSnackbar("Đã xóa món khỏi cửa hàng", { variant: "success" });
      setMenus((prev) => {
        const next = prev.filter((m) => m.id_mon_an !== id_mon_an);
        updateUsedCategoryIds(next);
        return next;
      });
      notifyMenuChanged();
    } catch (e) {
      enqueueSnackbar("Xóa món khỏi cửa hàng thất bại", { variant: "error" });
    }
  };

  // ====== IMPORT MODAL (role 2) ======
  const [openImport, setOpenImport] = useState(false);
  const [enterpriseList, setEnterpriseList] = useState<MenuItemType[]>([]);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<number[]>([]); // id_mon_an đã chọn

  const loadEnterpriseMenus = async () => {
    try {
      const { items } = await layTatCaMonAnChuan(undefined, undefined, 1, 500);
      setEnterpriseList((items || []) as any);
    } catch (e) {
      console.error("Lỗi nạp món DN:", e);
      setEnterpriseList([]);
    }
  };

  const inStore = new Set(menus.map((m) => m.id_mon_an));
  const filteredEnterprise = useMemo(() => {
    const key = q.trim().toLowerCase();
    return enterpriseList
      .filter((it) => !isStoreManager || Number(it.id_cua_hang) !== storeId)
      .filter((it) =>
        !key
          ? true
          : it.ten_mon_an?.toLowerCase().includes(key) ||
            it.mo_ta?.toLowerCase().includes(key)
      );
  }, [enterpriseList, q, isStoreManager, storeId]);

  const togglePick = (id: number) =>
    setPicked((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const handleImport = async () => {
    if (!picked.length) {
      enqueueSnackbar("Chưa chọn món nào", { variant: "info" });
      return;
    }
    if (!isStoreManager || !storeId) {
      enqueueSnackbar("Chỉ quản lý cửa hàng mới thực hiện thao tác này.", {
        variant: "warning",
      });
      return;
    }
    try {
      await nhanMonVeCuaHang(storeId, picked);
      enqueueSnackbar(`Đã nhận ${picked.length} món về cửa hàng`, {
        variant: "success",
      });
      setPicked([]);
      setOpenImport(false);
      // Reload danh sách từ API store để đảm bảo tồn tại sau reload
      await loadMenus();
    } catch (e) {
      enqueueSnackbar("Nhận món thất bại", { variant: "error" });
    }
  };

  // mở dialog xem addon
  const openViewAddons = (dishId: number) => {
    setViewDishId(dishId);
    setOpenAddonView(true);
  };

  const addonsOfViewDish = useMemo(
    () => (viewDishId ? addonsByDish[viewDishId] || [] : []),
    [viewDishId, addonsByDish]
  );

  // thông báo cho trang danh mục reload khi menu thay đổi
  const notifyMenuChanged = useCallback(() => {
    try {
      localStorage.setItem("menuChanged", String(Date.now()));
    } catch {}
    window.dispatchEvent(new Event("menu:changed"));
  }, []);

  const updateUsedCategoryIds = useCallback((list: MenuItemType[]) => {
    const ids = Array.from(
      new Set(
        list
          .map((m) => Number(m.id_danh_muc))
          .filter((x) => Number.isFinite(x))
      )
    );
    try {
      localStorage.setItem("menu:usedCategoryIds", JSON.stringify(ids));
    } catch {}
  }, []);

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Quản lý món ăn</h2>

            {/* Role 4: đi trang tạo món; Role 2: mở modal nhập món DN */}
            {role === 4 && (
              <AddButton
                onClick={() => navigate("/quanlydoanhnghiep/mon-an/them")}
              />
            )}
            {role === 2 && (
              <AddButton
                onClick={() => {
                  setOpenImport(true);
                  if (!enterpriseList.length) loadEnterpriseMenus();
                }}
              />
            )}
          </div>

          <div className="border border-e-black-300 rounded-xl overflow-hidden shadow-sm">
            <table className="min-w-full text-center bg-white">
              <thead className="bg-white-100">
                <tr>
                  <th className="px-4 py-2">STT</th>
                  <th className="px-4 py-2">Mã Món</th>
                  <th className="px-4 py-2">Mã Danh Mục</th>
                  <th className="px-4 py-2">Tên Món</th>
                  <th className="px-4 py-2">Mô tả</th>
                  <th className="px-4 py-2">Giá</th>
                  <th className="px-4 py-2">Món kèm</th>
                  <th className="px-4 py-2">Trạng thái</th>
                  <th className="px-4 py-2">Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {menus.map((item, idx) => {
                  const stt = (currentPage - 1) * rowsPerPage + idx + 1;
                  const addons = addonsByDish[item.id_mon_an] || [];
                  const top3 = addons.slice(0, 3);
                  const remain = Math.max(0, addons.length - 3);

                  return (
                    <tr
                      key={item.id_mon_an}
                      className="hover:bg-white-50 border-t border-black-200"
                    >
                      <td className="px-4 py-2">{stt}</td>
                      <td className="px-4 py-2">{item.id_mon_an}</td>
                      <td className="px-4 py-2">
                        {item.id_danh_muc ?? item.danh_muc?.id_danh_muc ?? "-"}
                      </td>
                      <td className="px-4 py-2">{item.ten_mon_an}</td>
                      <td className="px-4 py-2">{item.mo_ta}</td>
                      <td className="px-4 py-2">
                        {Number(item.gia).toLocaleString()}đ
                      </td>

                      {/* Món kèm: CHỈ XEM — chips tĩnh + nút con mắt mở dialog */}
                      <td className="px-4 py-2">
                        {addons.length === 0 ? (
                          <span className="text-gray-700">—</span>
                        ) : (
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            {top3.map((a) => (
                              <Chip
                                key={a.id_mon_phu}
                                label={a.ten_tuy_chon}
                                size="small"
                                sx={{ bgcolor: "#f3f4f6", color: "#111827" }} // xám nhạt, chữ đậm, dễ đọc
                              />
                            ))}
                            {remain > 0 && (
                              <Chip
                                label={`+${remain}`}
                                size="small"
                                sx={{ bgcolor: "#e5e7eb", color: "#111827" }}
                              />
                            )}
                            <Tooltip title="Xem tất cả món kèm" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openViewAddons(item.id_mon_an)}
                                aria-label="Xem món kèm"
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-2">
                        <Switch
                          checked={!!item.kha_dung}
                          onChange={() => handleToggle(item.id_mon_an)}
                          sx={{
                            "& .MuiSwitch-thumb": {
                              backgroundColor: !!item.kha_dung
                                ? "#2ABC2A"
                                : "#F20F0F",
                            },
                            "& .MuiSwitch-track": {
                              backgroundColor: !!item.kha_dung
                                ? "#C8FACC"
                                : "#FFD6D6",
                              opacity: 1,
                            },
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: !!item.kha_dung ? "#2ABC2A" : "#F20F0F",
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                              {
                                backgroundColor: !!item.kha_dung
                                  ? "#C8FACC"
                                  : "#FFD6D6",
                                opacity: 1,
                              },
                          }}
                        />
                      </td>

                      <td className="px-4 py-2">
                        <div className="flex justify-center">
                          <IconButton
                            onClick={(e) => handleMenuOpen(e, item.id_mon_an)}
                          >
                            <MoreVertIcon />
                          </IconButton>

                          <MuiMenu
                            anchorEl={anchorEl}
                            open={menuId === item.id_mon_an}
                            onClose={handleMenuClose}
                            anchorOrigin={{
                              vertical: "bottom",
                              horizontal: "right",
                            }}
                            transformOrigin={{
                              vertical: "top",
                              horizontal: "right",
                            }}
                          >
                            {isStoreManager ? (
                              <MenuItem
                                onClick={() => {
                                  setSelectedMonAn(item);
                                  setOpenDeleteDialog(true);
                                  handleMenuClose();
                                }}
                              >
                                <DeleteIcon sx={{ fontSize: 20, mr: 1 }} />
                                Xóa món ăn khỏi cửa hàng
                              </MenuItem>
                            ) : (
                              <>
                                <MenuItem
                                  onClick={() =>
                                    handleImageOpen(
                                      item.ten_mon_an,
                                      item.url_hinh
                                    )
                                  }
                                >
                                  <PhotoIcon sx={{ fontSize: 20, mr: 1 }} />
                                  Hình Ảnh
                                </MenuItem>

                                <MenuItem
                                  onClick={() => {
                                    setSelectedInfo(item);
                                    setOpenInfoDialog(true);
                                    handleMenuClose();
                                  }}
                                >
                                  <SettingsIcon sx={{ fontSize: 20, mr: 1 }} />
                                  Thông Tin
                                </MenuItem>

                                <MenuItem
                                  onClick={() => {
                                    setSelectedMonAn(item);
                                    setOpenDeleteDialog(true);
                                    handleMenuClose();
                                  }}
                                >
                                  <DeleteIcon sx={{ fontSize: 20, mr: 1 }} />{" "}
                                  Xóa
                                </MenuItem>
                              </>
                            )}
                          </MuiMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4">
            <TablePagination
              component="div"
              count={totalItems}
              page={currentPage - 1}
              onPageChange={(_, newPage) => setCurrentPage(newPage + 1)}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[10]}
              labelRowsPerPage="Số dòng mỗi trang"
            />

            <ImageDialog
              open={openImageDialog}
              onClose={() => setOpenImageDialog(false)}
              tenMon={selectedImage.ten}
              urlHinh={selectedImage.url}
              idMonAn={selectedImage.id_mon_an}
              onImageUpdated={(newUrl) => {
                if (!newUrl) return;
                setMenus((prev) =>
                  prev.map((it) =>
                    it.id_mon_an === selectedImage.id_mon_an
                      ? { ...it, url_hinh: newUrl }
                      : it
                  )
                );
                setSelectedImage((si) => ({ ...si, url: newUrl }));
              }}
            />

            {!isStoreManager && (
              <ThongTinDialog
                open={openInfoDialog}
                onClose={() => setOpenInfoDialog(false)}
                monAn={selectedInfo as any}
                onSaved={handleInfoSaved}
              />
            )}

            <ConfirmDeleteDialog
              open={openDeleteDialog}
              onClose={() => setOpenDeleteDialog(false)}
              onConfirm={() => {
                if (!selectedMonAn) return;
                if (isStoreManager && storeId) {
                  handleRemoveFromStore(selectedMonAn.id_mon_an);
                } else {
                  handleDeleteMonAn(selectedMonAn.id_mon_an);
                }
                setOpenDeleteDialog(false);
              }}
              ten={selectedMonAn?.ten_mon_an}
              loai="món ăn"
            />
          </div>
        </main>
      </div>

      {/* ===== Import Modal (role 2) ===== */}
      <Dialog
        fullWidth
        maxWidth="md"
        open={openImport && role === 2}
        onClose={() => setOpenImport(false)}
      >
        <DialogTitle>Nhận món từ Doanh nghiệp</DialogTitle>
        <DialogContent dividers>
          <div className="mb-3">
            <TextField
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo tên món hoặc mô tả…"
              fullWidth
              size="small"
            />
          </div>

          <div className="border rounded-lg overflow-hidden">
            <table className="min-w-full bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 w-10"></th>
                  <th className="px-3 py-2">Mã</th>
                  <th className="px-3 py-2">Mã Danh Mục</th>
                  <th className="px-3 py-2">Tên món</th>
                  <th className="px-3 py-2">Mô tả</th>
                  <th className="px-3 py-2">Món kèm</th>
                  <th className="px-3 py-2">Giá</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnterprise.map((m) => {
                  const addons = (m.mon_phus || []) as AddonItem[];
                  const top3 = addons.slice(0, 3);
                  const remain = Math.max(0, addons.length - 3);

                  return (
                    <tr key={m.id_mon_an} className="border-t">
                      <td className="px-3 py-2">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={picked.includes(m.id_mon_an)}
                              onChange={() => togglePick(m.id_mon_an)}
                              disabled={inStore.has(m.id_mon_an)}
                            />
                          }
                          label=""
                        />
                      </td>
                      <td className="px-3 py-2">{m.id_mon_an}</td>
                      <td className="px-3 py-2">
                        {m.id_danh_muc ?? m.danh_muc?.id_danh_muc ?? "-"}
                      </td>
                      <td className="px-3 py-2">{m.ten_mon_an}</td>
                      <td className="px-3 py-2">{m.mo_ta}</td>
                      <td className="px-3 py-2">
                        {addons.length === 0 ? (
                          <span className="text-gray-500">—</span>
                        ) : (
                          <div className="flex items-center gap-1 flex-wrap">
                            {top3.map((a) => (
                              <Chip
                                key={a.id_mon_phu}
                                label={a.ten_tuy_chon}
                                size="small"
                                sx={{ bgcolor: "#f3f4f6", color: "#111827" }}
                              />
                            ))}
                            {remain > 0 && (
                              <Chip
                                label={`+${remain}`}
                                size="small"
                                sx={{ bgcolor: "#e5e7eb", color: "#111827" }}
                              />
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {Number(m.gia).toLocaleString()}đ
                      </td>
                    </tr>
                  );
                })}
                {filteredEnterprise.length === 0 && (
                  <tr>
                    <td
                      className="px-3 py-6 text-center text-gray-500"
                      colSpan={7}
                    >
                      Không có món phù hợp
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImport(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleImport}>
            Nhận về cửa hàng
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== Dialog xem món kèm (chỉ xem) ===== */}
      <Dialog
        open={openAddonView}
        onClose={() => setOpenAddonView(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Món kèm</DialogTitle>
        <DialogContent dividers>
          {addonsOfViewDish.length === 0 ? (
            <div className="text-gray-600 text-center py-6">
              Không có món kèm
            </div>
          ) : (
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Tên</th>
                  <th className="px-3 py-2 text-left">Phụ thu</th>
                </tr>
              </thead>
              <tbody>
                {addonsOfViewDish.map((a) => (
                  <tr key={a.id_mon_phu} className="border-t">
                    <td className="px-3 py-2">{a.ten_tuy_chon}</td>
                    <td className="px-3 py-2">
                      {(Number(a.gia_tuy_chon) || 0).toLocaleString()}đ
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddonView(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
