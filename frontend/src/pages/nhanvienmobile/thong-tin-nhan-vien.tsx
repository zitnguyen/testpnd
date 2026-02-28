/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import nhanVienApi, {
  NhanVienResponse,
  UpdateNhanVienRequest,
} from "../../api/nhan-vien-api";
import cuaHangApi from "../../api/cua-hang-api";
import vaiTroApi from "../../api/vai-tro-api";
import {
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Avatar,
  InputAdornment,
  IconButton,
  Paper,
  Box,
  Skeleton,
  Tooltip,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import BadgeIcon from "@mui/icons-material/Badge";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import PermContactCalendarIcon from "@mui/icons-material/PermContactCalendar";

export default function ThongTinNhanVien() {
  const navigate = useNavigate();

  // States
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<boolean>(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState<boolean>(false);
  const [staffInfo, setStaffInfo] = useState<NhanVienResponse | null>(null);
  const [storeName, setStoreName] = useState<string>("");
  const [roleName, setRoleName] = useState<string>("");
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // API data states
  const [availableRoles, setAvailableRoles] = useState<any[]>([]);
  const [availableStores, setAvailableStores] = useState<any[]>([]);

  // Form states
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [formChanged, setFormChanged] = useState<boolean>(false);

  // Password states
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [showCurrentPassword, setShowCurrentPassword] =
    useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);
  useEffect(() => {
    if (staffInfo) {
      setFormChanged(
        fullName !== staffInfo.ho_ten ||
          phone !== staffInfo.sdt ||
          email !== staffInfo.email
      );
    }
  }, [fullName, phone, email, staffInfo]);

  // Load user data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const userData = JSON.parse(localStorage.getItem("user") || "{}");
        if (!userData || !userData.id_tai_khoan) {
          throw new Error("Không tìm thấy thông tin đăng nhập");
        }

        console.log("Loading employee data for ID:", userData.id_tai_khoan);
        const response = await nhanVienApi.layNhanVienTheoId(
          userData.id_tai_khoan
        );
        const staffData = response.data;
        console.log("Employee data loaded:", staffData);

        setStaffInfo(staffData);
        setFullName(staffData.ho_ten || "");
        setPhone(staffData.sdt || "");
        setEmail(staffData.email || "");

        const resolvedStoreName =
          staffData.ten_cua_hang ||
          (staffData as any)?.cua_hang?.ten_cua_hang ||
          (staffData as any)?.cua_hang?.ten ||
          (staffData as any)?.store?.ten_cua_hang ||
          (staffData as any)?.store?.name;

        if (resolvedStoreName) {
          console.log("Resolved store name:", resolvedStoreName);
          setStoreName(resolvedStoreName);
        } else if (staffData.id_cua_hang) {
          try {
            console.log("Fetching store name for ID:", staffData.id_cua_hang);
            const storeResponse = await cuaHangApi.layCuaHangTheoId(
              staffData.id_cua_hang
            );
            const fetched =
              (storeResponse.data as any)?.ten_cua_hang ||
              (storeResponse.data as any)?.ten ||
              `Cửa hàng #${staffData.id_cua_hang}`;
            setStoreName(fetched);
          } catch (error) {
            console.error("Error fetching store details:", error);
            setStoreName(`Cửa hàng #${staffData.id_cua_hang}`);
          }
        } else {
          setStoreName("Không xác định");
        }

        const resolvedRoleName =
          staffData.ten_vai_tro ||
          (staffData as any)?.vai_tro?.ten_vai_tro ||
          (staffData as any)?.vai_tro?.ten ||
          (staffData as any)?.role?.ten_vai_tro ||
          (staffData as any)?.role?.name;

        if (resolvedRoleName) {
          console.log("Resolved role name:", resolvedRoleName);
          setRoleName(resolvedRoleName);
        } else if (staffData.id_vai_tro) {
          try {
            console.log("Fetching role name for ID:", staffData.id_vai_tro);
            const roleResponse = await vaiTroApi.layVaiTroTheoId(
              staffData.id_vai_tro
            );
            const fetched =
              (roleResponse.data as any)?.ten_vai_tro ||
              (roleResponse.data as any)?.ten ||
              `Vai trò #${staffData.id_vai_tro}`;
            setRoleName(fetched);
          } catch (error) {
            console.error("Error fetching role details:", error);
            setRoleName(`Vai trò #${staffData.id_vai_tro}`);
          }
        } else {
          setRoleName("Không xác định");
        }

        try {
          const rolesResponse = await vaiTroApi.layTatCaVaiTro();
          setAvailableRoles(rolesResponse.data || []);
        } catch (error) {
          console.error("Error fetching all roles:", error);
          setAvailableRoles([]);
        }

        try {
          const storesResponse = await cuaHangApi.layTatCaCuaHang();
          setAvailableStores(storesResponse.data || []);
        } catch (error) {
          console.error("Error fetching all stores:", error);
          setAvailableStores([]);
        }
      } catch (error) {
        console.error("Failed to load data:", error);
        toast.error("Không thể tải thông tin cá nhân");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Update profile handler
  const handleUpdateProfile = async () => {
    if (!staffInfo) return;

    try {
      setUpdating(true);

      // Validation
      if (!fullName.trim()) {
        toast.error("Vui lòng nhập họ và tên");
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast.error("Email không hợp lệ");
        return;
      }

      // Create update payload
      const updateData: UpdateNhanVienRequest = {
        ho_ten: fullName,
        sdt: phone,
        email: email,
        id_cua_hang: staffInfo.id_cua_hang,
        id_vai_tro: staffInfo.id_vai_tro,
        hien_thi: staffInfo.hien_thi,
      };

      // Submit update
      await nhanVienApi.capNhatNhanVien(staffInfo.id, updateData);

      // Update localStorage
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      userData.ho_ten = fullName;
      userData.sdt = phone;
      userData.email = email;
      localStorage.setItem("user", JSON.stringify(userData));

      // Show success state
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);

      // Update staffInfo state
      setStaffInfo({
        ...staffInfo,
        ho_ten: fullName,
        sdt: phone,
        email: email,
      });

      toast.success("Cập nhật thông tin thành công!");
      setFormChanged(false);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      const errorMessage =
        error.response?.data?.message || "Có lỗi xảy ra khi cập nhật thông tin";
      toast.error(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Reset password form
  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // Handle dialog close
  const handlePasswordDialogClose = () => {
    resetPasswordForm();
    setPasswordDialogOpen(false);
  };

  // Password change handler
  const handleChangePassword = async () => {
    if (!currentPassword) {
      setPasswordError("Vui lòng nhập mật khẩu hiện tại");
      return;
    }

    if (!newPassword) {
      setPasswordError("Vui lòng nhập mật khẩu mới");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Mật khẩu xác nhận không khớp");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError("Mật khẩu mới phải khác mật khẩu hiện tại");
      return;
    }

    setPasswordError("");

    if (!staffInfo) return;

    try {
      setUpdating(true);
      await nhanVienApi.doiMatKhauNhanVien(staffInfo.id, {
        current_password: currentPassword,
        new_password: newPassword,
      });

      toast.success("Đổi mật khẩu thành công!");
      setPasswordDialogOpen(false);
      resetPasswordForm();
    } catch (error: any) {
      console.error("Error changing password:", error);
      const errorMessage =
        error.response?.data?.message || "Có lỗi xảy ra khi đổi mật khẩu";
      setPasswordError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Rendering
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50 py-8 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header Skeleton */}
          <div className="relative bg-gradient-to-r from-orange-500 to-red-500 py-6 px-4 rounded-xl mb-8">
            <div className="relative max-w-7xl mx-auto">
              <CircularProgress color="warning" />
              <span className="ml-3">Đang tải thông tin...</span>
            </div>
          </div>

          {/* Card Skeleton */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 relative">
              <div className="flex flex-col items-center md:items-start md:flex-row md:space-x-6">
                <Skeleton
                  variant="circular"
                  width={96}
                  height={96}
                  sx={{ bgcolor: "rgba(255,255,255,0.3)" }}
                />
                <div className="mt-6 md:mt-0">
                  <Skeleton
                    variant="text"
                    width={200}
                    height={32}
                    sx={{ bgcolor: "rgba(255,255,255,0.3)" }}
                  />
                  <Skeleton
                    variant="text"
                    width={150}
                    height={24}
                    sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
                  />
                  <Skeleton
                    variant="rounded"
                    width={120}
                    height={28}
                    sx={{ bgcolor: "rgba(255,255,255,0.2)", mt: 1 }}
                  />
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((section) => (
                  <div key={section} className="space-y-4">
                    <Skeleton variant="text" width={180} height={32} />
                    <Skeleton variant="rounded" height={56} />
                    <Skeleton variant="rounded" height={56} />
                    <Skeleton variant="rounded" height={56} />
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Skeleton variant="rounded" height={48} width="100%" />
                <Skeleton variant="rounded" height={48} width="100%" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50 py-8 px-4">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-orange-500 to-red-500 py-8 px-6 rounded-xl mb-8 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>

        <div className="relative max-w-7xl mx-auto text-white">
          <h1 className="text-2xl md:text-3xl font-bold">Thông tin cá nhân</h1>
          <p className="mt-2 opacity-90 flex items-center">
            <BadgeIcon sx={{ fontSize: 18, marginRight: 1 }} />
            Xem và cập nhật thông tin của bạn
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6 transform hover:scale-[1.01] transition-transform duration-300">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/20 to-red-500/20 rounded-full blur-2xl -mr-32 -mt-32"></div>

            <div className="flex flex-col items-center md:items-start md:flex-row md:space-x-8 relative z-10">
              <Avatar
                sx={{
                  width: 96,
                  height: 96,
                  fontSize: 36,
                  bgcolor: "white",
                  color: "#f97316",
                  fontWeight: "bold",
                  boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                }}
              >
                {fullName.charAt(0).toUpperCase()}
              </Avatar>

              <div className="mt-6 md:mt-0 text-center md:text-left text-white">
                <h2 className="text-3xl font-bold">{fullName}</h2>
                <p className="text-xl opacity-90 font-medium">{roleName}</p>
                <div className="flex items-center justify-center md:justify-start mt-3">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full py-1.5 px-4 text-sm font-medium">
                    <BusinessIcon sx={{ fontSize: 16, marginRight: 1 }} />
                    {storeName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Personal Information Section */}
              <div className="space-y-5">
                <h3 className="text-xl font-semibold text-gray-800 border-b border-orange-100 pb-2 flex items-center">
                  <EmailIcon sx={{ color: "#f97316", marginRight: 1 }} />
                  Thông tin liên hệ
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Họ và tên
                    </label>
                    <TextField
                      fullWidth
                      size="small"
                      variant="outlined"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={updating}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          "&.Mui-focused fieldset": {
                            borderColor: "#f97316",
                          },
                        },
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Email
                    </label>
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      variant="outlined"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={updating}
                      InputProps={{
                        startAdornment: (
                          <EmailIcon
                            sx={{ color: "#9ca3af", mr: 1, fontSize: 18 }}
                          />
                        ),
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          "&.Mui-focused fieldset": {
                            borderColor: "#f97316",
                          },
                        },
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Số điện thoại
                    </label>
                    <TextField
                      fullWidth
                      size="small"
                      variant="outlined"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={updating}
                      InputProps={{
                        startAdornment: (
                          <PhoneIcon
                            sx={{ color: "#9ca3af", mr: 1, fontSize: 18 }}
                          />
                        ),
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          "&.Mui-focused fieldset": {
                            borderColor: "#f97316",
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Role and Store Information Section */}
              <div className="space-y-5">
                <h3 className="text-xl font-semibold text-gray-800 border-b border-orange-100 pb-2 flex items-center">
                  <BusinessIcon sx={{ color: "#f97316", marginRight: 1 }} />
                  Thông tin công việc
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Vai trò
                    </label>
                    <TextField
                      fullWidth
                      size="small"
                      variant="outlined"
                      value={roleName || "Đang tải..."}
                      disabled
                      sx={{
                        backgroundColor: "#fff8f6",
                        "& .MuiOutlinedInput-root": {
                          "&.Mui-disabled fieldset": {
                            borderColor: "#fce7dd",
                          },
                        },
                        "& .MuiInputBase-input.Mui-disabled": {
                          WebkitTextFillColor: "#888",
                        },
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Cửa hàng
                    </label>
                    <TextField
                      fullWidth
                      size="small"
                      variant="outlined"
                      value={storeName || "Đang tải..."}
                      disabled
                      sx={{
                        backgroundColor: "#f0f7ff",
                        "& .MuiOutlinedInput-root": {
                          "&.Mui-disabled fieldset": {
                            borderColor: "#e0eaff",
                          },
                        },
                        "& .MuiInputBase-input.Mui-disabled": {
                          WebkitTextFillColor: "#888",
                        },
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm text-gray-600 font-medium">
                      Trạng thái
                    </label>
                    <div
                      className={`p-3 rounded-lg font-medium flex items-center ${
                        staffInfo?.hien_thi
                          ? "bg-green-50 text-green-700 border border-green-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      <div
                        className={`w-3 h-3 rounded-full mr-2 ${
                          staffInfo?.hien_thi
                            ? "bg-green-500 animate-pulse"
                            : "bg-red-500"
                        }`}
                      ></div>
                      {staffInfo?.hien_thi ? "Đang hoạt động" : "Tạm khóa"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons*/}
            <div className="mt-8 flex flex-col-reverse sm:flex-row gap-4">
              {/* Change Password Button */}
              <Button
                onClick={() => setPasswordDialogOpen(true)}
                disabled={updating}
                variant="outlined"
                fullWidth
                startIcon={<LockResetIcon />}
                sx={{
                  py: 1.5,
                  flex: 1,
                  borderColor: "#f97316",
                  color: "#f97316",
                  "&:hover": {
                    borderColor: "#ea580c",
                    backgroundColor: "rgba(249, 115, 22, 0.04)",
                    boxShadow: "0 2px 8px rgba(249, 115, 22, 0.15)",
                  },
                  fontWeight: "medium",
                  borderRadius: "8px",
                  textTransform: "none",
                  fontSize: "1rem",
                }}
              >
                Đổi mật khẩu
              </Button>

              {/* Save Changes Button */}
              <Tooltip
                title={formChanged ? "Lưu thay đổi" : "Chưa có thay đổi để lưu"}
              >
                <span className="flex-1">
                  <Button
                    onClick={handleUpdateProfile}
                    disabled={updating || !formChanged}
                    variant="contained"
                    fullWidth
                    startIcon={saveSuccess ? null : <SaveIcon />}
                    sx={{
                      py: 1.5,
                      flex: 1,
                      background: "linear-gradient(to right, #f97316, #ef4444)",
                      boxShadow: "0 4px 12px rgba(239, 68, 68, 0.2)",
                      "&:hover": {
                        background:
                          "linear-gradient(to right, #ea580c, #dc2626)",
                        boxShadow: "0 6px 16px rgba(239, 68, 68, 0.3)",
                      },
                      "&.Mui-disabled": {
                        background: "#e5e7eb",
                        color: "#9ca3af",
                      },
                      fontWeight: "bold",
                      borderRadius: "8px",
                      textTransform: "none",
                      fontSize: "1rem",
                    }}
                  >
                    {updating
                      ? "Đang cập nhật..."
                      : saveSuccess
                      ? "Đã lưu thành công ✓"
                      : "Lưu thay đổi"}
                  </Button>
                </span>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="text-center mb-8">
          <Button
            onClick={() => navigate(-1)}
            startIcon={<ArrowBackIcon />}
            sx={{
              color: "#4b5563",
              "&:hover": {
                backgroundColor: "rgba(249, 115, 22, 0.08)",
                color: "#f97316",
              },
              textTransform: "none",
            }}
          >
            Quay lại
          </Button>
        </div>
      </div>

      {/* Password Change Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => !updating && handlePasswordDialogClose()}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 0,
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: "#ff6b12",
            color: "white",
            fontWeight: "bold",
            fontSize: "1.1rem",
            py: 2,
            px: 2,
          }}
        >
          Đổi mật khẩu
        </DialogTitle>

        <DialogContent sx={{ py: 2, px: 2 }}>
          <div className="space-y-2 pt-2">
            <TextField
              label="Mật khẩu hiện tại"
              type={showCurrentPassword ? "text" : "password"}
              fullWidth
              variant="outlined"
              size="small"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={updating}
              InputProps={{
                endAdornment: (
                  <IconButton
                    edge="end"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? (
                      <VisibilityOffIcon sx={{ color: "#999" }} />
                    ) : (
                      <VisibilityIcon sx={{ color: "#999" }} />
                    )}
                  </IconButton>
                ),
              }}
              sx={{
                mb: 1,
                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    borderColor: "#ddd",
                  },
                },
              }}
            />

            <TextField
              label="Mật khẩu mới"
              type={showNewPassword ? "text" : "password"}
              fullWidth
              variant="outlined"
              size="small"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={updating}
              InputProps={{
                endAdornment: (
                  <IconButton
                    edge="end"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <VisibilityOffIcon sx={{ color: "#999" }} />
                    ) : (
                      <VisibilityIcon sx={{ color: "#999" }} />
                    )}
                  </IconButton>
                ),
              }}
              sx={{
                mb: 1,
                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    borderColor: "#ddd",
                  },
                },
              }}
            />

            <TextField
              label="Nhập lại mật khẩu mới"
              type={showConfirmPassword ? "text" : "password"}
              fullWidth
              variant="outlined"
              size="small"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={updating}
              error={!!passwordError}
              helperText={passwordError}
              InputProps={{
                endAdornment: (
                  <IconButton
                    edge="end"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <VisibilityOffIcon sx={{ color: "#999" }} />
                    ) : (
                      <VisibilityIcon sx={{ color: "#999" }} />
                    )}
                  </IconButton>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    borderColor: "#ddd",
                  },
                },
                "& .MuiFormHelperText-root": {
                  fontSize: "0.75rem",
                },
              }}
            />
          </div>
        </DialogContent>

        <DialogActions sx={{ px: 2, pb: 2, pt: 0 }}>
          <Button
            onClick={handlePasswordDialogClose}
            disabled={updating}
            sx={{
              color: "#777",
              textTransform: "none",
              fontWeight: "normal",
              "&:hover": {
                backgroundColor: "transparent",
                color: "#555",
              },
            }}
          >
            Hủy
          </Button>

          <Button
            onClick={handleChangePassword}
            variant="contained"
            disabled={
              updating || !currentPassword || !newPassword || !confirmPassword
            }
            sx={{
              background: "#e6e6e6",
              color: "#333",
              textTransform: "none",
              fontWeight: "medium",
              boxShadow: "none",
              borderRadius: 0.5,
              px: 4,
              "&:hover": {
                background: "#d9d9d9",
                boxShadow: "none",
              },
            }}
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
