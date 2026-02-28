import { ArrowLeft } from "lucide-react"; // Hoặc dùng icon khác tùy bạn
import { useNavigate } from "react-router-dom";

export default function NutQuayLai() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)} // 👈 Quay lại trang trước trong history
        className="bg-white hover:bg-gray-300 text-gray-800 font-semibold px-4 py-2 rounded-[15px] border border-black flex items-center gap-2"
    >
      {/* Vòng tròn bao mũi tên có border */}
      <span className="w-6 h-6 rounded-full bg-white text-black border border-black flex items-center justify-center">
        <ArrowLeft className="w-4 h-4" />
      </span>
      Quay lại
    </button>
  );
}
