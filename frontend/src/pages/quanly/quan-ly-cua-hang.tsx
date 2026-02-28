import { useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import NutThem from "@/components/admin/nut-them";   // dùng lại nút Thêm bạn đã có
import { Button } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import NutXoa from "@/components/admin/nut-xoa";

type Row = {
  id: number;
  ten: string;
  doanhNghiep: string;
  diaChi: string;
  quanLy: string;
  sdt: string;
};

// Dữ liệu cứng mẫu cho bảng quản lý cửa hàng
const rows: Row[] = [
  {
    id: 1,
    ten: "Cửa hàng A",
    doanhNghiep: "Công ty Alpha",
    diaChi: "123 Lê Lợi, Q.1, TP.HCM",
    quanLy: "Nguyễn Văn A",
    sdt: "0901234567",
  },
  {
    id: 2,
    ten: "Cửa hàng B",
    doanhNghiep: "Công ty Beta",
    diaChi: "456 Trần Hưng Đạo, Q.5, TP.HCM",
    quanLy: "Trần Thị B",
    sdt: "0912345678",
  },
  {
    id: 3,
    ten: "Cửa hàng C",
    doanhNghiep: "Tập đoàn Gamma",
    diaChi: "789 Nguyễn Trãi, Q.10, TP.HCM",
    quanLy: "Lê Văn C",
    sdt: "0923456789",
  },
  {
    id: 4,
    ten: "Cửa hàng D",
    doanhNghiep: "Công ty Delta",
    diaChi: "12 Phan Đăng Lưu, Q.Bình Thạnh, TP.HCM",
    quanLy: "Phạm Thị D",
    sdt: "0934567890",
  },
  {
    id: 5,
    ten: "Cửa hàng E",
    doanhNghiep: "Công ty Epsilon",
    diaChi: "34 Lý Thường Kiệt, Q.Tân Bình, TP.HCM",
    quanLy: "Võ Văn E",
    sdt: "0945678901",
  },
];

export default function QuanLyCuaHang() {
  const [q, setQ] = useState("");

  return (
    <div className="w-full">
      {/* tiêu đề đúng khoảng cách/kiểu chữ */}
      <h1 className="text-2xl font-bold mb-3">Quản lý  cửa hàng</h1>

      {/* thanh tìm kiếm + nút thêm */}
      <div className="flex items-center justify-between">
        {/* ô tìm màu xanh dương đậm, bo tròn full */}
        <div className="flex items-center bg-[#0B46FF] rounded-full h-8 px-3 w-[250px]">
          <SearchIcon className="text-white mr-2 !text-[18px]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm cửa hàng"
            className="bg-transparent placeholder-white text-white text-sm outline-none w-full"
          />
        </div>

        {/* nút Thêm (dùng component có icon ảnh insert) */}
        <NutThem onClick={() => { /* open modal thêm */ }} />
      </div>

      {/* bảng đúng style: viền bo tròn, header xám nhạt, có cột Doanh nghiệp */}
      <div className="mt-4 border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr className="text-left">
              <th className="px-4 py-3">Tên cửa hàng</th>
              <th className="px-4 py-3">Doanh nghiệp</th>
              <th className="px-4 py-3">Địa chỉ</th>
              <th className="px-4 py-3">Người quản lý</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3 text-center">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-6">{r.ten}</td>
                <td className="px-4 py-6">{r.doanhNghiep}</td>
                <td className="px-4 py-6">{r.diaChi}</td>
                <td className="px-4 py-6">{r.quanLy}</td>
                <td className="px-4 py-6">{r.sdt}</td>
                <td className="px-4 py-6">
                  <div className="flex justify-center gap-3">
                    {/* Nút Sửa màu xanh ngọc */}
                    <Button
                      variant="contained"
                      startIcon={<EditOutlinedIcon />}
                      sx={{
                        backgroundColor: "#22C1DC",
                        borderRadius: "8px",
                        textTransform: "none",
                        fontWeight: "bold",
                        "&:hover": { backgroundColor: "#18AECB" },
                      }}
                    >
                      Sửa
                    </Button>

                    {/* Nút Xóa đỏ (reuse) */}
                    <NutXoa />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
