import AddButton from "@/components/admin/nut-them";
import EditButton from "@/components/admin/nut-cap-nhat";
import DeleteButton from "@/components/admin/nut-xoa";
import ConfirmDeleteDialog from "@/components/admin/hop-thoai-xac-nhan-xoa";
import ImageDialog from "@/components/admin/hop-thoai-hinh-anh";
import ThongTinDialog from "@/components/admin/hop-thoai-thong-tin";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconButton,
  Menu as MuiMenu,
  MenuItem,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Chip,
  Tooltip,
  Switch,
} from "@mui/material";
import PhotoIcon from "@mui/icons-material/Photo";
import EditIcon from "@mui/icons-material/Edit";
import SettingsIcon from "@mui/icons-material/Settings";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { enqueueSnackbar } from "notistack";
import { useDebounce } from "use-debounce";
import { useAuth } from "@/contexts/AuthProvider";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
import {
  layTatCaMonAnChuan,
  capNhatTrangThaiMonAn,
  xoaMonAn,
  layMonAnTheoId,
} from "@/api/mon-an-api";

type AddonItem = { id: number; ten: string; phu_thu?: number };

interface MenuItemType {
  id_mon_an: number;
  ten_mon_an: string;
  mo_ta: string;
  gia: number | string;
  url_hinh: string;
  kha_dung: boolean | number;
  id_danh_muc: number;
  id_cua_hang?: number;
  danh_muc?: { id_danh_muc?: number; ten_danh_muc?: string };
  mon_phus?: Array<{
    id_mon_phu: number;
    ten_tuy_chon: string;
    gia_tuy_chon?: number;
  }>;
  created_at?: string;
  updated_at?: string;
}

export default function QuanLyMonAnDoanhNghiep() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDoanhNghiep = user?.id_vai_tro === 4 || user?.id_vai_tro === 6;

  const [enterpriseId, setEnterpriseId] = useState<number | null>(
    (user as any)?.id_doanh_nghiep ?? null
  );

  const [q, setQ] = useState("");
  const [debouncedQ] = useDebounce(q.trim(), 300);

  const [menus, setMenus] = useState<MenuItemType[]>([]);
  // View-only add-ons for the selected dish (no local mocks)
  const [viewAddons, setViewAddons] = useState<AddonItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuId, setMenuId] = useState<number | null>(null);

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

  const [openAddonView, setOpenAddonView] = useState(false);
  const [viewDishId, setViewDishId] = useState<number | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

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

  const loadMenus = async () => {
    try {
      // Lọc theo doanh nghiệp chưa được BE hỗ trợ trực tiếp -> bỏ enterpriseId ở API layer.
      // Nếu cần lọc thêm theo danh mục, có thể truyền id_danh_muc làm tham số thứ 2.
      const { items, total } = await layTatCaMonAnChuan(
        debouncedQ || undefined,
        undefined,
        currentPage,
        rowsPerPage
      );
      // Chuẩn hoá field kha_dung từ 'active' của BE
      const list = (items || []).map((it: any) => ({
        ...it,
        kha_dung: typeof it.kha_dung !== "undefined" ? it.kha_dung : it.active,
      }));
      setMenus(list as any);
      setTotalItems(total || list.length);
    } catch (err) {
      console.error("Lỗi khi tải món DN:", err);
      setMenus([]);
      setTotalItems(0);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQ, enterpriseId]);

  useEffect(() => {
    if (!isDoanhNghiep) return;
    loadMenus(); // eslint-disable-line
  }, [currentPage, debouncedQ, enterpriseId, isDoanhNghiep]);

  const handleInfoSaved = (u: any) =>
    setMenus((prev) =>
      prev.map((m) => (m.id_mon_an === u.id_mon_an ? { ...m, ...u } : m))
    );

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
      setMenus((prev) => prev.filter((m) => m.id_mon_an !== id));
      setTotalItems((t) => Math.max(0, t - 1));
    } catch {
      enqueueSnackbar("Xóa món ăn thất bại", { variant: "error" });
    }
  };

  const openViewAddons = async (dish: MenuItemType) => {
    setViewDishId(dish.id_mon_an);
    setViewLoading(true);
    setOpenAddonView(true);
    // Prefer data from list; if missing, fetch detail
    if (dish.mon_phus && dish.mon_phus.length) {
      const mapped = dish.mon_phus.map((a) => ({
        id: a.id_mon_phu,
        ten: a.ten_tuy_chon,
        phu_thu: a.gia_tuy_chon || 0,
      }));
      setViewAddons(mapped);
      setViewLoading(false);
      return;
    }
    try {
      const detail = await layMonAnTheoId(dish.id_mon_an);
      const data = detail?.data || detail;
      const mapped = (data?.mon_phus || []).map((a: any) => ({
        id: Number(a.id_mon_phu),
        ten: String(a.ten_tuy_chon || ""),
        phu_thu: Number(a.gia_tuy_chon || 0),
      }));
      setViewAddons(mapped);
    } catch (e) {
      console.error("Lỗi tải món kèm chi tiết:", e);
      setViewAddons([]);
    } finally {
      setViewLoading(false);
    }
  };

  if (!isDoanhNghiep) {
    return (
      <div className="p-6">
        <h2 className="text-lg font-semibold">
          Bạn không có quyền truy cập trang này.
        </h2>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6">
          <div className="flex items-end justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Quản lý món ăn
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Tổng: {totalItems} món
              </p>
            </div>
            <AddButton
              onClick={() => navigate("/quanlydoanhnghiep/mon-an/them")}
            />
          </div>

          <form
            className="flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm mb-4"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm món ăn, mô tả…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400 px-2"
              aria-label="Tìm món ăn"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-white font-semibold bg-[#DE6604] hover:bg-[#c45500] focus:outline-none focus:ring-2 focus:ring-[#DE6604]/30 transition"
            >
              Tìm kiếm
            </button>
          </form>

          <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-left">
                  <th className="px-4 py-3">STT</th>
                  <th className="px-4 py-3">Mã món</th>
                  <th className="px-4 py-3">Mã danh mục</th>
                  <th className="px-4 py-3">Hình ảnh</th>
                  <th className="px-4 py-3">Tên món</th>
                  <th className="px-4 py-3">Mô tả</th>
                  <th className="px-4 py-3">Giá</th>
                  <th className="px-4 py-3">Món kèm</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-center">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {menus.map((item, idx) => {
                  const stt = (currentPage - 1) * rowsPerPage + idx + 1;
                  const addons: AddonItem[] = (item.mon_phus || []).map(
                    (a) => ({
                      id: Number((a as any).id_mon_phu),
                      ten: String((a as any).ten_tuy_chon || ""),
                      phu_thu: Number((a as any).gia_tuy_chon || 0),
                    })
                  );
                  const top3: AddonItem[] = addons.slice(0, 3);
                  const remain = Math.max(0, addons.length - 3);

                  return (
                    <tr
                      key={item.id_mon_an}
                      className="border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors"
                    >
                      <td className="px-4 py-3">{stt}</td>
                      <td className="px-4 py-3 font-semibold">
                        {item.id_mon_an}
                      </td>
                      <td className="px-4 py-3">
                        {item.id_danh_muc ?? item.danh_muc?.id_danh_muc ?? "-"}
                      </td>
                      <td className="px-4 py-3">
                        {item.url_hinh ? (
                          <img
                            src={item.url_hinh}
                            alt={item.ten_mon_an}
                            className="w-12 h-12 object-cover rounded-md border"
                          />
                        ) : (
                          <span className="text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{item.ten_mon_an}</td>
                      <td className="px-4 py-3">{item.mo_ta}</td>
                      <td className="px-4 py-3">
                        {Number(item.gia).toLocaleString()}đ
                      </td>

                      <td className="px-4 py-3">
                        {addons.length === 0 ? (
                          <span className="text-gray-700">—</span>
                        ) : (
                          <div className="flex items-center gap-1 flex-wrap">
                            {top3.map((a: AddonItem) => (
                              <Chip
                                key={a.id}
                                label={a.ten}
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
                            <Tooltip title="Xem tất cả món kèm" arrow>
                              <IconButton
                                size="small"
                                onClick={() => openViewAddons(item)}
                                aria-label="Xem món kèm"
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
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
                              color: "#2ABC2A",
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                              { backgroundColor: "#C8FACC", opacity: 1 },
                          }}
                        />
                      </td>

                      <td className="px-4 py-3">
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
                            <MenuItem
                              onClick={() => {
                                navigate("/quanlydoanhnghiep/mon-an/them", {
                                  state: { dish: item },
                                });
                                handleMenuClose();
                              }}
                            >
                              <EditIcon sx={{ fontSize: 20, mr: 1 }} />
                              Sửa
                            </MenuItem>
                            <MenuItem
                              onClick={() =>
                                handleImageOpen(item.ten_mon_an, item.url_hinh)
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
                              <DeleteIcon sx={{ fontSize: 20, mr: 1 }} />
                              Xóa
                            </MenuItem>
                          </MuiMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {menus.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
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
          </div>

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

          <ThongTinDialog
            open={openInfoDialog}
            onClose={() => setOpenInfoDialog(false)}
            monAn={selectedInfo as any}
            onSaved={handleInfoSaved}
          />

          <ConfirmDeleteDialog
            open={openDeleteDialog}
            onClose={() => setOpenDeleteDialog(false)}
            onConfirm={() => {
              if (selectedMonAn) {
                handleDeleteMonAn(selectedMonAn.id_mon_an);
                setOpenDeleteDialog(false);
              }
            }}
            ten={selectedMonAn?.ten_mon_an}
            loai="món ăn"
          />
        </main>
      </div>

      <Dialog
        open={openAddonView}
        onClose={() => setOpenAddonView(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Món kèm</DialogTitle>
        <DialogContent dividers>
          {viewLoading ? (
            <div className="text-gray-600 text-center py-6">Đang tải…</div>
          ) : viewAddons.length === 0 ? (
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
                {viewAddons.map((a: AddonItem) => (
                  <tr key={a.id} className="border-t">
                    <td className="px-3 py-2">{a.ten}</td>
                    <td className="px-3 py-2">
                      {(a.phu_thu || 0).toLocaleString()}đ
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
