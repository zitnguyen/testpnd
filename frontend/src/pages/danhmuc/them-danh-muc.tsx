import { useState, ChangeEvent, FormEvent, useEffect } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BackButton from "../../components/admin/nut-quay-lai";
import SaveButton from "../../components/admin/nut-luu";
import { useLocation, useNavigate } from "react-router-dom"; // Import useLocation to access state
import { useSnackbar } from 'notistack';
import { AxiosError } from "axios";
import { taoDanhMuc, capNhatDanhMuc } from "../../api/danh-muc-api";
//import { message } from "antd";
type CategoryForm = {
  id_danh_muc: string;
  ten_danh_muc: string;
  mo_ta: string;
  id_cua_hang: number; // Chuyển đổi sang số nguyên nếu cần
};
export default function ThemDanhMuc() {
  const location = useLocation(); // Get the current location
  const catagory = location.state?.category
  const navigate = useNavigate(); // Use useNavigate for navigation
  //const [collapsed, setCollapsed] = useState(false);
  const [id_danh_muc, setIddanhmuc] = useState(catagory?.id_danh_muc || ""); // Use optional chaining to handle undefined state
  const [ten_danh_muc, setTendanhmuc] = useState(catagory?.ten_danh_muc || ""); // Use optional chaining to handle undefined state
  const [mo_ta, setMota] = useState(catagory?.mo_ta || "");
  const [isSubmitting, setIsSubmitting] = useState(false);  // Use optional chaining to handle undefined state
  useEffect(() => {
    // If category data is available, update the state
    if (catagory) {
      setIddanhmuc(catagory.id_danh_muc || "");
      setTendanhmuc(catagory.ten_danh_muc || "");
      setMota(catagory.mo_ta || "");
    }
  }, [catagory]); // Update state when category changes
  // Nếu có dữ liệu từ state, cập nhật các trường tương ứng
  const { enqueueSnackbar } = useSnackbar();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const id_cua_hang1: number = user?.id_cua_hang ?? 1;
  // const id_cua_hang1 = user?.id_cua_hang ?? null;
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting) {
      console.warn("🚫 Đã gửi rồi, đang chờ phản hồi...");
      return;
    }

    setIsSubmitting(true);

    const formData: CategoryForm = {
      id_danh_muc,
      ten_danh_muc,
      mo_ta,
      id_cua_hang: id_cua_hang1, // Giả sử id_cua_hang là 1 nếu không có dữ liệu
    };

    try {
      if (catagory) {
        await capNhatDanhMuc(id_danh_muc, formData);
        enqueueSnackbar('Cập nhật danh mục thành công!', { variant: 'success' });
      } else {
        await taoDanhMuc(formData);
        enqueueSnackbar('Thêm danh mục thành công!', { variant: 'success' });
        setIddanhmuc("");
        setTendanhmuc("");
        setMota("");
      }

      navigate("/admin/quanlydanhmuc", {
        state: { newCategory: formData }
      });
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      console.error("❌ Đã xảy ra lỗi khi lưu danh mục:", axiosError.response?.data || axiosError.message);
      enqueueSnackbar('❌ Không thể lưu danh mục. Vui lòng thử lại!', { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6">
          {/* Breadcrumb + nút lưu */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-1 text-sm">
              <h2 className="text-xl font-bold">Quản lý danh mục</h2>
              <PlayArrowIcon fontSize="small" className="text-black" />
              <span className="text-blue-600">{catagory ? "Cập Nhật Danh Mục" : "Thêm Danh Mục"}</span>
            </div>


          </div>
          <div className="flex justify-between items-center mb-4">
            {/* Nút quay lại */}
            <BackButton />
            {/* Nút lưu */}
            <button
              type="submit"
              form="category-form"
              disabled={isSubmitting}
              className={`${isSubmitting ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
                }`}
            >
              <SaveButton loading={isSubmitting} />
            </button>
          </div>

          {/* Form nội dung */}
          <form
            id="category-form"
            onSubmit={handleSubmit}
            className="space-y-6  rounded-xl p-6 shadow-sm bg-white"
          >
            <hr className="border-t border-black mb-6" />
            <h3 className="text-center text-lg font-semibold">{catagory ? "Thông tin danh mục" : "Thông tin danh mục mới"}</h3>

            <div className="grid grid-cols-1 gap-4">


              {/* Tên danh mục */}
              <div>
                <label className="block font-medium mb-1">Tên Danh Mục</label>
                <input
                  name="name"
                  value={ten_danh_muc}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setTendanhmuc(e.target.value)}
                  className="border rounded px-4 py-2 w-full"
                  required
                />
              </div>

              {/* Mô tả */}
              <div>
                <label className="block font-medium mb-1">Mô tả</label>
                <textarea
                  name="description"
                  value={mo_ta}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setMota(e.target.value)}
                  className="border rounded px-4 py-2 w-full min-h-[80px]"
                />
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
