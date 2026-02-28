import { VaiTroResponse } from "../../api/vai-tro-api";
import { CuaHangResponse } from "../../api/cua-hang-api";
import AddButton from "../../components/admin/nut-them";
import { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "react-toastify";
import nhanVienApi, {
  NhanVienResponse,
  CreateNhanVienRequest,
  UpdateNhanVienRequest,
} from "../../api/nhan-vien-api";
import HistoryIcon from "@mui/icons-material/History";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import { timKiem } from "../../api/tim-kiem-api";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import vaiTroApi from "../../api/vai-tro-api";
import cuaHangApi from "../../api/cua-hang-api";

const ENTERPRISE_ROLE_ID = 4;

const defaultRoles = [
  { id_vai_tro: 1, ten_vai_tro: "Nhân Viên" },
  { id_vai_tro: 2, ten_vai_tro: "Thu Ngân" },
  { id_vai_tro: 3, ten_vai_tro: "Quản Lý" },
];

const defaultStores: CuaHangResponse[] = [
  { id_cua_hang: 1, ten_cua_hang: "Cửa hàng mặc định" } as any,
];

export default function QuanLyNhanVien() {
  const [staffList, setStaffList] = useState<NhanVienResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [roles, setRoles] = useState<VaiTroResponse[]>([]);
  const [cuaHangOptions, setCuaHangOptions] = useState<CuaHangResponse[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<NhanVienResponse | null>(
    null
  );
  const [staffToDelete, setStaffToDelete] = useState<number | null>(null);

  const [newStaff, setNewStaff] = useState<Partial<CreateNhanVienRequest>>({
    ho_ten: "",
    sdt: "",
    email: "",
    mat_khau: "",
    id_cua_hang: undefined,
    id_vai_tro: 1,
    hien_thi: true,
  });

  // Tìm kiếm nhân viên theo từ khóa từ AdminHeader
  const { searchQuery } = useSearch();
  const [debouncedSearch] = useDebounce(searchQuery.trim(), 400);
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const id_cua_hang1 = user?.id_cua_hang ?? null;

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      if (!debouncedSearch) return;
      try {
        const data = await timKiem(
          "staff",
          id_cua_hang1
            ? { q: debouncedSearch, id_cua_hang: id_cua_hang1 }
            : { q: debouncedSearch },
          { signal: controller.signal }
        );
        const items = data?.data?.data || [];
        const mapped = items.map((it: any) => ({
          id: it.id_tai_khoan ?? it.id ?? 0,
          ho_ten: it.ho_ten ?? "",
          sdt: String(it.sdt ?? ""),
          email: it.email ?? "",
          id_cua_hang: it.id_cua_hang ?? 1,
          ten_cua_hang: it.ten_cua_hang ?? "",
          id_vai_tro: Number(it.id_vai_tro ?? 2),
          ten_vai_tro: it.ten_vai_tro ?? "",
          hien_thi: Boolean(
            typeof it.hien_thi === "boolean"
              ? it.hien_thi
              : (it.hien_thi ?? 1) == 1
          ),
          created_at: it.created_at ?? it.ngay_tao ?? new Date().toISOString(),
          updated_at:
            it.updated_at ?? it.created_at ?? new Date().toISOString(),
        })) as NhanVienResponse[];
        setStaffList(mapped);
      } catch (err: any) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED")
          return;
        console.error("Lỗi khi tìm kiếm nhân viên:", err);
        setStaffList([]);
      }
    };

    load();
    return () => controller.abort();
  }, [debouncedSearch, id_cua_hang1]);

  const [editPassword, setEditPassword] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<number | "all">("all");
  const [statusFilter, setStatusFilter] = useState<boolean | "all">("all");
  const [storeFilter, setStoreFilter] = useState<number | "all">("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchValue, setSearchValue] = useState("");

  // Helpers to identify the enterprise role robustly (by id or name)
  const removeAccents = (str: string = "") =>
    str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const isEnterpriseRole = (role: { id_vai_tro?: any; ten_vai_tro?: any }) => {
    const id = Number(role?.id_vai_tro);
    const name = String(role?.ten_vai_tro || "");
    const nameNoAccents = removeAccents(name).toLowerCase();
    return (
      id === ENTERPRISE_ROLE_ID ||
      name.toLowerCase().includes("doanh nghi") ||
      nameNoAccents.includes("doanh nghiep")
    );
  };

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const response = await nhanVienApi.layTatCaNhanVien();
      const sortedStaff = [...response.data].sort((a, b) => {
        const dateA = new Date(b.created_at || b.updated_at || 0).getTime();
        const dateB = new Date(a.created_at || a.updated_at || 0).getTime();
        return dateA - dateB;
      });
      setStaffList(sortedStaff);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Không thể tải danh sách nhân viên");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchValue);
      setPage(0);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchValue]);

  const navigate = useNavigate();
  const handleActivityLogClick = () => {
    navigate("/admin/staff/activityLog");
  };

  // Helper functions

  const getRoleName = (roleId: number): string => {
    const role = roles.find((r) => r.id_vai_tro === roleId);
    return role ? role.ten_vai_tro : "Không xác định";
  };

  const getUserName = (userId: number): string => {
    const user = staffList.find((s) => s.id === userId);
    return user ? user.ho_ten : `Người dùng #${userId}`;
  };

  const handleAddSubmit = async () => {
    try {
      if (
        !newStaff.ho_ten ||
        !newStaff.email ||
        !newStaff.mat_khau ||
        !newStaff.id_cua_hang ||
        !newStaff.id_vai_tro
      ) {
        toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
        return;
      }
      const pickedRole = roles.find(
        (r) => Number(r.id_vai_tro) === Number(newStaff.id_vai_tro)
      );
      if (
        Number(newStaff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
        isEnterpriseRole({
          id_vai_tro: newStaff.id_vai_tro,
          ten_vai_tro: pickedRole?.ten_vai_tro,
        })
      ) {
        toast.error("Không thể gán vai trò Doanh nghiệp cho nhân viên tại đây");
        return;
      }

      const staffToAdd: CreateNhanVienRequest = {
        ho_ten: newStaff.ho_ten,
        sdt: newStaff.sdt || "",
        email: newStaff.email,
        mat_khau: newStaff.mat_khau,
        id_cua_hang: Number(newStaff.id_cua_hang),
        id_vai_tro: Number(newStaff.id_vai_tro),
        hien_thi: Boolean(newStaff.hien_thi),
      };
      console.log("staffToAdd", staffToAdd);
      await nhanVienApi.taoNhanVien(staffToAdd);

      const updatedList = await nhanVienApi.layTatCaNhanVien();
      setStaffList(updatedList.data);

      setAddDialogOpen(false);
      setNewStaff({
        ho_ten: "",
        sdt: "",
        email: "",
        mat_khau: "",
        id_cua_hang: cuaHangOptions[0].id_cua_hang,
        id_vai_tro: 2,
        hien_thi: true,
      });

      toast.success("Thêm nhân viên thành công!");
    } catch (error: any) {
      const updatedList = await nhanVienApi.layTatCaNhanVien();
      setStaffList(updatedList.data);

      const found = updatedList.data.some(
        (nv: NhanVienResponse) =>
          nv.email === newStaff.email && nv.ho_ten === newStaff.ho_ten
      );
      if (found) {
        setAddDialogOpen(false);
        setNewStaff({
          ho_ten: "",
          sdt: "",
          email: "",
          mat_khau: "",
          id_cua_hang: cuaHangOptions[0].id_cua_hang,
          id_vai_tro: 2,
          hien_thi: true,
        });
        toast.success("Thêm nhân viên thành công");
      } else {
        let errorMessage = "Có lỗi xảy ra khi thêm nhân viên";
        if (error.response?.data?.errors) {
          const errors = error.response.data.errors;
          errorMessage = Object.values(errors).flat().join(" ");
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }
        toast.error(errorMessage);
      }
    }
  };

  const handleEditSubmit = async () => {
    if (!selectedStaff) return;

    try {
      const pickedRole = roles.find(
        (r) => Number(r.id_vai_tro) === Number(selectedStaff.id_vai_tro)
      );
      if (
        Number(selectedStaff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
        isEnterpriseRole({
          id_vai_tro: selectedStaff.id_vai_tro,
          ten_vai_tro: pickedRole?.ten_vai_tro,
        })
      ) {
        toast.error("Không thể đổi sang vai trò Doanh nghiệp tại đây");
        return;
      }
      const updateData: UpdateNhanVienRequest & { mat_khau?: string } = {
        ho_ten: selectedStaff.ho_ten,
        sdt: selectedStaff.sdt,
        email: selectedStaff.email,
        hien_thi: selectedStaff.hien_thi,
        id_cua_hang: selectedStaff.id_cua_hang,
        id_vai_tro: selectedStaff.id_vai_tro,
      };

      if (editPassword.trim() !== "") {
        updateData.mat_khau = editPassword;
      }

      await nhanVienApi.capNhatNhanVien(selectedStaff.id, updateData);

      const updatedList = await nhanVienApi.layTatCaNhanVien();
      setStaffList(updatedList.data);

      setEditDialogOpen(false);
      setSelectedStaff(null);
      setEditPassword("");
      toast.success("Cập nhật nhân viên thành công!");
    } catch (error: any) {
      console.error("Error updating employee:", error);
      const errorMessage =
        error.response?.data?.message || "Có lỗi xảy ra khi cập nhật nhân viên";
      toast.error(errorMessage);
    }
  };

  const handleDeleteConfirm = async () => {
    if (staffToDelete === null) return;

    try {
      await nhanVienApi.xoaNhanVien(staffToDelete);
      const updatedList = await nhanVienApi.layTatCaNhanVien();
      setStaffList(updatedList.data);

      setDeleteDialogOpen(false);
      setStaffToDelete(null);
      toast.success("Xóa nhân viên thành công!");
    } catch (error: any) {
      console.error("Error deleting employee:", error);
      const errorMessage =
        error.response?.data?.message || "Có lỗi xảy ra khi xóa nhân viên";
      toast.error(errorMessage);
    }
  };

  // Handle toggle visibility (update employee status)
  const [confirmStatusDialogOpen, setConfirmStatusDialogOpen] = useState(false);
  const [staffToToggle, setStaffToToggle] = useState<NhanVienResponse | null>(
    null
  );

  const toggleVisibility = async (id: number) => {
    try {
      const employee = staffList.find((s) => s.id === id);
      if (!employee) return;

      const updateData: UpdateNhanVienRequest = {
        ...employee,
        hien_thi: !employee.hien_thi,
      };

      await nhanVienApi.capNhatNhanVien(id, updateData);

      setStaffList((prevList) =>
        prevList.map((staff) =>
          staff.id === id ? { ...staff, hien_thi: !staff.hien_thi } : staff
        )
      );

      toast.success(
        `${!employee.hien_thi ? "Kích hoạt" : "Tạm khóa"} nhân viên thành công!`
      );
    } catch (error: any) {
      console.error("Error toggling employee visibility:", error);
      toast.error("Có lỗi xảy ra khi cập nhật trạng thái nhân viên");
    }
  };

  const handleAddClick = () => {
    setAddDialogOpen(true);
  };

  const handleEditClick = (staff: NhanVienResponse) => {
    setSelectedStaff(staff);
    setEditPassword("");
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (id: number) => {
    setStaffToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleToggleVisibilityClick = (staff: NhanVienResponse) => {
    setStaffToToggle(staff);
    setConfirmStatusDialogOpen(true);
  };

  const handleConfirmToggleVisibility = async () => {
    if (!staffToToggle) return;

    try {
      await nhanVienApi.capNhatTrangThaiNhanVien(staffToToggle.id, {
        hien_thi: !staffToToggle.hien_thi,
      });
      setStaffList((prevList) =>
        prevList.map((staff) =>
          staff.id === staffToToggle.id
            ? { ...staff, hien_thi: !staff.hien_thi }
            : staff
        )
      );

      toast.success(
        `${
          !staffToToggle.hien_thi ? "Kích hoạt" : "Tạm khóa"
        } nhân viên thành công!`
      );
    } catch (error: any) {
      console.error("Error toggling employee visibility:", error);

      let errorMessage = "Có lỗi xảy ra khi cập nhật trạng thái nhân viên";

      if (error.response?.data?.errors) {
        const errorDetails = Object.values(error.response.data.errors)
          .flat()
          .join(", ");
        errorMessage = `Lỗi: ${errorDetails}`;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast.error(errorMessage);
    } finally {
      setConfirmStatusDialogOpen(false);
      setStaffToToggle(null);
    }
  };

  const filteredStaff = useMemo(() => {
    return staffList.filter((staff) => {
      // Ẩn tài khoản vai trò Doanh nghiệp (theo id hoặc tên)
      if (
        Number(staff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
        isEnterpriseRole({
          id_vai_tro: staff.id_vai_tro,
          ten_vai_tro: staff.ten_vai_tro,
        })
      )
        return false;
      const matchesSearch =
        searchTerm.trim() === "" ||
        staff.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `NV${staff.id.toString().padStart(3, "0")}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        staff.sdt?.includes(searchTerm);

      const matchesRole =
        roleFilter === "all" ||
        parseInt(staff.id_vai_tro.toString(), 10) ===
          (typeof roleFilter === "string"
            ? parseInt(roleFilter, 10)
            : roleFilter);
      const matchesStore =
        storeFilter === "all" ||
        Number(staff.id_cua_hang) ===
          (typeof storeFilter === "string"
            ? parseInt(storeFilter, 10)
            : storeFilter);
      const matchesStatus =
        statusFilter === "all" ||
        Boolean(staff.hien_thi) === Boolean(statusFilter);

      return matchesSearch && matchesRole && matchesStatus && matchesStore;
    });
  }, [staffList, searchTerm, roleFilter, statusFilter, storeFilter]);

  const paginatedStaff = filteredStaff.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        // Initialize with defaults (already without enterprise)
        setRoles(defaultRoles);
        setCuaHangOptions(defaultStores);

        try {
          const staffResponse = await nhanVienApi.layTatCaNhanVien();
          const uniqueRoles = new Map();
          staffResponse.data.forEach((staff) => {
            if (staff.id_vai_tro && staff.ten_vai_tro) {
              uniqueRoles.set(staff.id_vai_tro, {
                id_vai_tro: staff.id_vai_tro,
                ten_vai_tro: staff.ten_vai_tro,
              });
            }
          });

          if (uniqueRoles.size > 0) {
            const all = Array.from(uniqueRoles.values()) as VaiTroResponse[];
            const filtered = all.filter((r) => !isEnterpriseRole(r));
            setRoles(filtered.length ? filtered : defaultRoles);
          }
        } catch (error) {
          console.error("Không thể lấy dữ liệu vai trò:", error);
        }

        try {
          const storesResponse = await cuaHangApi.layTatCaCuaHang();
          if (storesResponse.data && storesResponse.data.length > 0) {
            setCuaHangOptions(storesResponse.data);
          }
        } catch (error) {
          console.error("Không thể lấy dữ liệu cửa hàng:", error);
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu:", error);
        toast.error(
          "Không thể tải vai trò hoặc cửa hàng. Đang sử dụng giá trị mặc định."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  useEffect(() => {
    if (cuaHangOptions.length > 0 && roles.length > 0) {
      const firstNonEnterprise =
        roles.find((r) => !isEnterpriseRole(r)) || roles[0];
      setNewStaff((prev) => ({
        ...prev,
        id_cua_hang: prev.id_cua_hang ?? cuaHangOptions[0].id_cua_hang,
        id_vai_tro: prev.id_vai_tro ?? firstNonEnterprise.id_vai_tro,
      }));
    }
  }, [cuaHangOptions, roles]);

  if (loading || loadingOptions) {
    return (
      <div className="flex min-h-screen bg-white">
        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6">
            <div className="flex justify-center items-center h-full">
              <div className="animate-pulse text-lg font-medium text-gray-500">
                Đang tải dữ liệu...
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Quản lý nhân viên</h2>
            <div className="flex gap-2">
              <Button
                onClick={handleActivityLogClick}
                variant="contained"
                startIcon={<HistoryIcon />}
                sx={{
                  backgroundColor: "#9C27B0",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  textTransform: "none",
                  px: 3,
                  py: 1,
                  "&:hover": { backgroundColor: "#7B1FA2" },
                }}
              >
                Nhật ký hoạt động
              </Button>
              <div className="cursor-pointer" onClick={handleAddClick}>
                <AddButton />
              </div>
            </div>
          </div>

          <div className="mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Tìm kiếm */}
              <div className="flex-1 min-w-[250px] relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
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
                  placeholder="Tìm kiếm theo tên, email, số điện thoại..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Lọc theo vai trò */}
              <div className="w-full md:w-auto">
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel id="role-filter-label">Vai trò</InputLabel>
                  <Select
                    labelId="role-filter-label"
                    value={roleFilter}
                    label="Vai trò"
                    onChange={(e) => {
                      setRoleFilter(e.target.value as number | "all");
                      setPage(0);
                    }}
                    displayEmpty
                  >
                    <MenuItem value="all">Tất cả vai trò</MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role.id_vai_tro} value={role.id_vai_tro}>
                        {role.ten_vai_tro}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              {/* Lọc theo cửa hàng */}
              <div className="w-full md:w-auto">
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel id="store-filter-label">Cửa hàng</InputLabel>
                  <Select
                    labelId="store-filter-label"
                    value={storeFilter}
                    label="Cửa hàng"
                    onChange={(e) => {
                      setStoreFilter(e.target.value as number | "all");
                      setPage(0);
                    }}
                    displayEmpty
                  >
                    <MenuItem value="all">Tất cả cửa hàng</MenuItem>
                    {cuaHangOptions.map((ch) => (
                      <MenuItem key={ch.id_cua_hang} value={ch.id_cua_hang}>
                        {ch.ten_cua_hang}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              {/* Lọc theo trạng thái */}
              <div className="w-full md:w-auto">
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel id="status-filter-label">Trạng thái</InputLabel>
                  <Select
                    labelId="status-filter-label"
                    value={statusFilter}
                    label="Trạng thái"
                    onChange={(e) => {
                      setStatusFilter(e.target.value as boolean | "all");
                      setPage(0);
                    }}
                    displayEmpty
                  >
                    <MenuItem value="all">Tất cả trạng thái</MenuItem>
                    <MenuItem value="true">Đang hoạt động</MenuItem>
                    <MenuItem value="false">Tạm khóa</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {/* Hiển thị số lượng kết quả */}
              <div className="ml-auto text-sm text-gray-500">
                Hiển thị {filteredStaff.length} / {staffList.length} nhân viên
              </div>
            </div>
          </div>

          <div className="rounded-md overflow-hidden shadow-sm">
            <table className="min-w-full text-left bg-white rounded-lg overflow-hidden">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    STT
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Mã NV
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Họ và tên
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Số điện thoại
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Vai trò
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedStaff.length > 0 ? (
                  paginatedStaff.map((staff, index) => (
                    <tr
                      key={staff.id}
                      className="hover:bg-gray-50 border-t border-gray-200 transition-colors duration-150"
                    >
                      <td className="px-4 py-3">
                        {page * rowsPerPage + index + 1}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        NV{staff.id.toString().padStart(3, "0")}
                      </td>
                      <td className="px-4 py-3">{staff.ho_ten}</td>
                      <td className="px-4 py-3">{staff.sdt || "—"}</td>
                      <td className="px-4 py-3">{staff.email || "—"}</td>
                      <td className="px-4 py-3">
                        {staff.ten_vai_tro || getRoleName(staff.id_vai_tro)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            staff.hien_thi
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {staff.hien_thi ? "Đang hoạt động" : "Tạm khóa"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleToggleVisibilityClick(staff)}
                            className={`w-8 h-8 rounded-lg p-0 text-white flex items-center justify-center ${
                              staff.hien_thi
                                ? "bg-[#FFD700] hover:bg-[#FFC000]"
                                : "bg-[#FF6347] hover:bg-[#E05040]"
                            } transition-colors`}
                          >
                            {staff.hien_thi ? (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="1.5"
                                stroke="currentColor"
                                className="w-5 h-5"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                />
                              </svg>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth="1.5"
                                stroke="currentColor"
                                className="w-5 h-5"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                                />
                              </svg>
                            )}
                          </button>
                          <button
                            onClick={() => handleEditClick(staff)}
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
                            onClick={() => handleDeleteClick(staff.id)}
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
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      {searchTerm ||
                      roleFilter !== "all" ||
                      statusFilter !== "all" ? (
                        <div className="flex flex-col items-center">
                          <svg
                            className="h-12 w-12 text-gray-400 mb-2"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <p className="text-lg font-medium">
                            Không tìm thấy nhân viên nào phù hợp
                          </p>
                          <button
                            onClick={() => {
                              setSearchTerm("");
                              setRoleFilter("all");
                              setStatusFilter("all");
                            }}
                            className="mt-2 text-blue-600 hover:text-blue-800"
                          >
                            Xóa bộ lọc
                          </button>
                        </div>
                      ) : (
                        "Chưa có nhân viên nào"
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Hiển thị {page * rowsPerPage + 1} đến{" "}
              {Math.min((page + 1) * rowsPerPage, filteredStaff.length)} trong
              số {filteredStaff.length} nhân viên
            </div>
            <TablePagination
              component="div"
              count={filteredStaff.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Hiển thị:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} trong ${count}`
              }
              rowsPerPageOptions={[5, 10, 25, 50]}
              sx={{
                "& .MuiTablePagination-select": { paddingY: 1 },
              }}
            />
          </div>
        </main>
      </div>

      {/* Add Dialog */}
      <Dialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        fullWidth
      >
        <DialogTitle>Thêm nhân viên mới</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Họ và tên *"
            fullWidth
            variant="outlined"
            value={newStaff.ho_ten}
            onChange={(e) =>
              setNewStaff({ ...newStaff, ho_ten: e.target.value })
            }
          />
          <TextField
            margin="dense"
            label="Số điện thoại"
            fullWidth
            variant="outlined"
            value={newStaff.sdt}
            onChange={(e) => setNewStaff({ ...newStaff, sdt: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Email *"
            type="email"
            fullWidth
            variant="outlined"
            value={newStaff.email}
            onChange={(e) =>
              setNewStaff({ ...newStaff, email: e.target.value })
            }
          />
          <TextField
            margin="dense"
            label="Mật khẩu *"
            type="password"
            fullWidth
            variant="outlined"
            value={newStaff.mat_khau}
            onChange={(e) =>
              setNewStaff({ ...newStaff, mat_khau: e.target.value })
            }
          />
          <FormControl fullWidth margin="dense">
            <InputLabel>Cửa hàng</InputLabel>
            <Select
              value={newStaff.id_cua_hang ?? ""}
              label="Cửa hàng"
              onChange={(e) =>
                setNewStaff({
                  ...newStaff,
                  id_cua_hang: Number(e.target.value),
                })
              }
            >
              {cuaHangOptions.map((ch) => (
                <MenuItem key={ch.id_cua_hang} value={ch.id_cua_hang}>
                  {ch.ten_cua_hang}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="dense">
            <InputLabel>Vai trò</InputLabel>
            <Select
              value={newStaff.id_vai_tro ?? ""}
              label="Vai trò"
              onChange={(e) =>
                setNewStaff({
                  ...newStaff,
                  id_vai_tro: Number(e.target.value),
                })
              }
            >
              {roles.map((role) => (
                <MenuItem key={role.id_vai_tro} value={role.id_vai_tro}>
                  {role.ten_vai_tro}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="dense">
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={newStaff.hien_thi ? "true" : "false"}
              label="Trạng thái"
              onChange={(e) =>
                setNewStaff({
                  ...newStaff,
                  hien_thi: e.target.value === "true",
                })
              }
            >
              <MenuItem value="true">Đang hoạt động</MenuItem>
              <MenuItem value="false">Tạm khóa</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleAddSubmit} variant="contained" color="primary">
            Thêm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        fullWidth
      >
        <DialogTitle>Chỉnh sửa nhân viên</DialogTitle>
        <DialogContent>
          {selectedStaff && (
            <>
              <TextField
                margin="dense"
                label="Họ và tên"
                fullWidth
                variant="outlined"
                value={selectedStaff.ho_ten}
                onChange={(e) =>
                  setSelectedStaff({ ...selectedStaff, ho_ten: e.target.value })
                }
              />
              <TextField
                margin="dense"
                label="Số điện thoại"
                fullWidth
                variant="outlined"
                value={selectedStaff.sdt}
                onChange={(e) =>
                  setSelectedStaff({ ...selectedStaff, sdt: e.target.value })
                }
              />
              <TextField
                margin="dense"
                label="Email"
                type="email"
                fullWidth
                variant="outlined"
                value={selectedStaff.email}
                onChange={(e) =>
                  setSelectedStaff({ ...selectedStaff, email: e.target.value })
                }
              />
              {/* Optional password field */}
              <TextField
                margin="dense"
                label="Mật khẩu (để trống nếu không đổi)"
                type="password"
                fullWidth
                variant="outlined"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                autoComplete="new-password"
              />
              <FormControl fullWidth margin="dense">
                <InputLabel>Cửa hàng</InputLabel>
                <Select
                  value={selectedStaff?.id_cua_hang ?? ""}
                  label="Cửa hàng"
                  onChange={(e) =>
                    setSelectedStaff(
                      selectedStaff
                        ? {
                            ...selectedStaff,
                            id_cua_hang: Number(e.target.value),
                          }
                        : null
                    )
                  }
                >
                  {cuaHangOptions.map((ch) => (
                    <MenuItem key={ch.id_cua_hang} value={ch.id_cua_hang}>
                      {ch.ten_cua_hang}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth margin="dense">
                <InputLabel>Vai trò</InputLabel>
                <Select
                  value={selectedStaff.id_vai_tro}
                  label="Vai trò"
                  onChange={(e) =>
                    setSelectedStaff({
                      ...selectedStaff,
                      id_vai_tro: Number(e.target.value),
                    })
                  }
                >
                  {roles.map((role) => (
                    <MenuItem key={role.id_vai_tro} value={role.id_vai_tro}>
                      {role.ten_vai_tro}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth margin="dense">
                <InputLabel>Trạng thái</InputLabel>
                <Select
                  value={selectedStaff.hien_thi ? "true" : "false"}
                  label="Trạng thái"
                  onChange={(e) =>
                    setSelectedStaff({
                      ...selectedStaff,
                      hien_thi: e.target.value === "true",
                    })
                  }
                >
                  <MenuItem value="true">Đang hoạt động</MenuItem>
                  <MenuItem value="false">Tạm khóa</MenuItem>
                </Select>
              </FormControl>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Hủy</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            color="primary"
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc chắn muốn xóa nhân viên này không? Hành động này không
            thể hoàn tác.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleDeleteConfirm} color="error">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Toggle Confirmation Dialog */}
      <Dialog
        open={confirmStatusDialogOpen}
        onClose={() => setConfirmStatusDialogOpen(false)}
      >
        <DialogTitle>
          {staffToToggle?.hien_thi
            ? "Tạm khóa nhân viên"
            : "Kích hoạt nhân viên"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Bạn có chắc muốn{" "}
            {staffToToggle?.hien_thi ? "tạm khóa" : "kích hoạt"} nhân viên{" "}
            <strong>{staffToToggle?.ho_ten}</strong>?
            {staffToToggle?.hien_thi && (
              <span className="block mt-2 text-red-500">
                Nhân viên sẽ không thể đăng nhập vào hệ thống khi bị tạm khóa.
              </span>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setConfirmStatusDialogOpen(false)}
            color="inherit"
          >
            Hủy
          </Button>
          <Button
            onClick={handleConfirmToggleVisibility}
            color="primary"
            variant="contained"
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
