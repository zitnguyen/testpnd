import axios, { AxiosError } from "axios";
import { useEffect, useState } from "react";
import danhMucApi from "@/api/danh-muc-api";

type Category = {
  id_danh_muc: number;
  ten_danh_muc: string;
  mo_ta: string;

  id_cuacc_hang: number;
};

// ✅ Định nghĩa kiểu đúng cho response từ API
type ApiResponse = {
  trang_thai: string;
  du_lieu: Category[];
  thong_bao: string;
  tong_so: number;

  ngay_tao: string;
  ngay_cap_nhat: string;
};

// Hook trả về categories, loading và error

export function useCategory(): {
  categories: Category[];
  loading: boolean;
  error: string;
  removeCategory: (id: string) => void;
} {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const layTatCaDanhMuc = async () => {
      try {
        setLoading(true);
        const response = await danhMucApi.layTatCaDanhMuc();
        const data = response.data?.du_lieu ?? response.data?.data ?? [];
        setCategories(data);
        setError("");
      } catch (err) {
        const axiosError = err as AxiosError;
        setError(axiosError.message || "Lỗi không xác định");
      } finally {
        setLoading(false);
      }
    };

    layTatCaDanhMuc();
  }, []);

  const removeCategory = (id: string) => {
    setCategories((prevCategories) =>
      prevCategories.filter(
        (category) => category.id_danh_muc.toString() !== id
      )
    );
  };

  return { categories, loading, error, removeCategory };
}
