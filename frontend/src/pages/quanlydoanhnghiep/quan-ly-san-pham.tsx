import { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  Button,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import http from "@/config/axios";

interface SanPham {
  id: number;
  ma_san_pham: string;
  ma_danh_muc: string;
  ten_mon: string;
  mo_ta: string;
  gia: number;
  trang_thai: boolean;
}

export default function QuanLySanPham() {
  const [sanPhams, setSanPhams] = useState<SanPham[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get("/api/quanly/sanpham");
        if (Array.isArray(res.data)) setSanPhams(res.data as SanPham[]);
        else setSanPhams([]);
      } catch {
        setSanPhams([]);
      }
    })();
  }, []);

  const filtered = sanPhams.filter(
    (sp) =>
      sp.ten_mon.toLowerCase().includes(search.toLowerCase()) ||
      sp.ma_san_pham.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold mb-3">Quản lý sản phẩm</h1>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center bg-[#0B46FF] rounded-full h-8 px-3 w-[250px]">
          <SearchIcon className="text-white mr-2 !text-[18px]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm sản phẩm"
            className="bg-transparent placeholder-white text-white text-sm outline-none w-full"
          />
        </div>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ background: "#0B46FF", borderRadius: 2, fontWeight: 600 }}
        >
          Thêm
        </Button>
      </div>
      <TableContainer component={Paper} className="rounded-xl border">
        <Table size="small">
          <TableHead>
            <TableRow className="bg-gray-100">
              <TableCell>Mã sản phẩm</TableCell>
              <TableCell>Mã Danh Mục</TableCell>
              <TableCell>Tên Món</TableCell>
              <TableCell>Mô Tả</TableCell>
              <TableCell>Giá</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell align="center">Hành động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((sp) => (
              <TableRow key={sp.id}>
                <TableCell>{sp.ma_san_pham}</TableCell>
                <TableCell>{sp.ma_danh_muc}</TableCell>
                <TableCell>{sp.ten_mon}</TableCell>
                <TableCell>{sp.mo_ta}</TableCell>
                <TableCell>{sp.gia.toLocaleString()}</TableCell>
                <TableCell>
                  <Switch checked={sp.trang_thai} color="success" />
                </TableCell>
                <TableCell align="center">
                  <Button size="small" color="success">
                    <ImageIcon />
                  </Button>
                  <Button size="small" color="primary">
                    <SettingsIcon />
                  </Button>
                  <Button size="small" color="info">
                    <EditIcon />
                  </Button>
                  <Button size="small" color="error">
                    <DeleteIcon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  align="center"
                  className="py-8 text-gray-400"
                >
                  Không có sản phẩm nào
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
