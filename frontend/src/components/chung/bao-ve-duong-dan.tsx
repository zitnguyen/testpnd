import React, { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";

interface BaoVeDuongDanProps {
  allowedRoles?: number[]; // rỗng = mọi role
  children: React.ReactNode;
}

const BaoVeDuongDan: React.FC<BaoVeDuongDanProps> = ({
  allowedRoles = [],
  children,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // TÍNH QUYỀN: làm TRƯỚC mọi return
  const role = user?.id_vai_tro ? Number(user.id_vai_tro) : null;
  const hasRoleLimit = Array.isArray(allowedRoles) && allowedRoles.length > 0;
  const isAllowed = !hasRoleLimit || (role !== null && allowedRoles.includes(role));

  // Hook phải LUÔN được gọi mỗi render (không phụ thuộc return nhánh dưới)
  useEffect(() => {
    // chỉ hẹn giờ chuyển nếu đã xác định đăng nhập nhưng không đủ quyền
    if (isAuthenticated && !isAllowed) {
      const t = setTimeout(() => navigate("/login", { replace: true }), 2000);
      return () => clearTimeout(t);
    }
  }, [isAuthenticated, isAllowed, navigate]);

  // --- từ đây mới return theo điều kiện ---

  // 1) Loading
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // 2) Chưa đăng nhập
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3) Không đủ quyền
  if (!isAllowed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh]">
        <div className="bg-white rounded-lg shadow-lg px-8 py-6 border border-orange-200 max-w-md w-full">
          <div className="flex flex-col items-center">
            <svg
              className="w-14 h-14 text-orange-500 mb-3"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5"
              />
            </svg>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Truy cập bị từ chối
            </h2>
            <p className="text-gray-600 text-center mb-1">
              Bạn không đủ quyền để truy cập trang này.
            </p>
            <p className="text-sm text-gray-400">
              Đang chuyển về trang đăng nhập...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 4) Hợp lệ
  return <>{children}</>;
};

export default BaoVeDuongDan;
