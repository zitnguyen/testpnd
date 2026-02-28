// src/hooks/useAuth.ts
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  type User,
  login as apiLogin,
  logout as apiLogout,
  checkLoginStatus as apiCheckLoginStatus,
  rememberIsOn,
  rememberSaveCreds,
  prefillSetAfterLogout,
} from "@/api/dang-nhap-api";

const TAB_KEY = "tab_session_alive";

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    emailOrPhone: string,
    password: string,
    opts?: { remember?: boolean }
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthProvider = (): AuthContextType => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const status = await apiCheckLoginStatus();
      if (status.isLoggedIn && status.user) {
        const tabAlive = sessionStorage.getItem(TAB_KEY) === "1";
        if (!rememberIsOn() && !tabAlive) {
          try {
            await apiLogout();
          } catch {}
          sessionStorage.removeItem(TAB_KEY);
          setUser(null);
        } else {
          setUser(status.user);
          if (rememberIsOn()) {
            sessionStorage.setItem(TAB_KEY, "1");
          }
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (
      emailOrPhone: string,
      password: string,
      opts?: { remember?: boolean }
    ): Promise<boolean> => {
      try {
        const res = await apiLogin(emailOrPhone, password);
        if (res?.user) {
          setUser(res.user);
          sessionStorage.setItem(TAB_KEY, "1");
          if (opts?.remember || rememberIsOn()) {
            rememberSaveCreds({ login: emailOrPhone, password });
          }
          // Đợi một chút để đảm bảo state được cập nhật
          await new Promise(resolve => setTimeout(resolve, 50));
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      prefillSetAfterLogout();
      sessionStorage.removeItem(TAB_KEY);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      checkAuth,
    }),
    [user, isLoading, login, logout, checkAuth]
  );
};
