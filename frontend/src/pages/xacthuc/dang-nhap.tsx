import { useUniqueRandomPositions } from "../../hooks/useRandomPosition";
import KhoiKhuonMau from "../../components/chung/khoi-khuon-mau";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

import {
  rememberIsOn,
  rememberSet,
  rememberLoadCreds,
  prefillConsumeAfterLogout,
} from "@/api/dang-nhap-api";

const sizes = [
  "w-48 h-48",
  "w-40 h-40",
  "w-32 h-32",
  "w-64 h-64",
  "w-10 h-10",
  "w-12 h-12",
  "w-8 h-8",
  "w-16 h-16",
  "w-20 h-20",
  "w-24 h-24",
  "w-28 h-28",
  "w-36 h-36",
  "w-52 h-52",
  "w-56 h-56",
];

export default function DangNhap() {
  const positions = useUniqueRandomPositions(sizes.length);

  const [login, setLogin] = useState(""); // <--- thay vì email
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { login: authLogin, user, isAuthenticated, checkAuth } = useAuth();

  const [remember, setRemember] = useState<boolean>(rememberIsOn());

  useEffect(() => {
    const shouldPrefill = remember || prefillConsumeAfterLogout();
    if (shouldPrefill) {
      const c = rememberLoadCreds();
      if (c) {
        setLogin(c.login || "");
        setPassword(c.password || "");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Chuyển hướng nếu đã đăng nhập
  useEffect(() => {
    if (isAuthenticated && user && user.id_vai_tro) {
      const role = Number(user.id_vai_tro);
      if (role === 1) {
        navigate("/nhanvien", { replace: true });
      } else if (role === 2) {
        navigate("/admin", { replace: true });
      } else if (role === 3) {
        navigate("/thungan", { replace: true });
      } else if (role === 4 || role === 6) {
        navigate("/quanlydoanhnghiep", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;
    setLoginError("");
    setPasswordError("");
    setError("");

    if (!login) {
      setLoginError("Vui lòng nhập email hoặc số điện thoại");
      hasError = true;
    }
    if (!password) {
      setPasswordError("Vui lòng nhập mật khẩu");
      hasError = true;
    }
    if (hasError) return;

    setIsLoading(true);
    try {
      // gọi context login (sửa AuthProvider để nhận login thay vì email)
      const success = await authLogin(login, password, { remember });

      if (success) {
        toast.success("Đăng nhập thành công!");
        // Gọi lại checkAuth để đảm bảo user được load đúng từ server
        await checkAuth();
      } else {
        setError("Đăng nhập thất bại. Vui lòng kiểm tra lại!");
        toast.error("Đăng nhập thất bại!");
      }
    } catch (error: any) {
      setError(error.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại!");
      toast.error(error.message || "Đăng nhập thất bại!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#DE6604] flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0">
        {sizes.map((size, idx) => (
          <KhoiKhuonMau
            key={idx}
            size={size}
            top={positions[idx].top}
            left={positions[idx].left}
            delay={positions[idx].delay}
          />
        ))}
      </div>

      {/* Form */}
      <div
        className="
            relative 
            bg-gradient-to-b from-orange-50/95 to-white/95 
            p-8 rounded-xl 
            shadow-[0_20px_50px_rgba(222,102,4,0.4),0_10px_20px_rgba(0,0,0,0.1)] 
            ring-2 ring-orange-200/40
            w-80 z-10
            transition-transform hover:-translate-y-1
        "
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-1">
          <div className="w-32 h-32 md:w-36 md:h-36 rounded-full bg-black flex flex-col items-center justify-center text-yellow-400 text-center shadow-md shadow-yellow-400/30 mb-2">
            <span className="text-lg md:text-2xl font-semibold leading-tight">
              Restaurant
            </span>
            <span className="text-sm md:text-base">since 2025</span>
          </div>
          <h1 className="text-center text-3xl font-bold text-black-700 mt-6 mb-0">
            Xin chào !
          </h1>
        </div>

        <form onSubmit={handleLogin} className="mt-0">
          <div className="mb-3">
            <label className="block text-[17.5px] font-medium text-black-700 mb-1">
              Email hoặc số điện thoại
            </label>
            <input
              type="text"
              placeholder="Nhập email hoặc SĐT"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400 text-base placeholder:text-gray-400"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              disabled={isLoading}
            />
            {loginError && (
              <div className="text-xs text-red-500 mt-1">{loginError}</div>
            )}
          </div>

          <div className="mb-3">
            <label className="block text-[17.5px] font-medium text-black-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-orange-400 text-base placeholder:text-gray-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
            {passwordError && (
              <div className="text-xs text-red-500 mt-1">{passwordError}</div>
            )}
          </div>

          <div className="flex items-center mb-5">
            <input
              type="checkbox"
              id="remember"
              className="accent-orange-500"
              checked={remember}
              onChange={() => {
                const next = !remember;
                setRemember(next);
                rememberSet(next);
              }}
            />
            <label
              htmlFor="remember"
              className="text-base text-gray-600 select-none ml-1"
            >
              Ghi nhớ mật khẩu
            </label>
          </div>

          {error && (
            <div className="text-xs text-red-500 mb-3 text-center">{error}</div>
          )}

          <div className="flex justify-center">
            <button
              type="submit"
              className="group w-44 bg-[#DE6604] hover:bg-orange-600 text-orange-50 py-3 rounded shadow text-base font-semibold transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              <span className="group-hover:text-white transition-colors duration-150">
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
