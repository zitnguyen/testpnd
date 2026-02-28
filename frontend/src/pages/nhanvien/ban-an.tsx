import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { toast } from "react-toastify";
import axios from "axios";

// Fake API + hardcoded data for demo
// Chỉ lấy danh sách bàn ăn từ backend
const fetchBanAnList = async () => {
  const res = await axios.get("http://localhost:8000/api/get-ban-an-lay-danh-sach");
  // Laravel paginator: res.data.data.data
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data.data)) return res.data.data;
  if (res.data && res.data.data && Array.isArray(res.data.data.data)) return res.data.data.data;
  return [];
};

const BanAnPage: React.FC = () => {
  const [banAnList, setBanAnList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBan, setSelectedBan] = useState<any | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [form, setForm] = useState({
    ten_khach: "",
    so_dien_thoai: "",
    thoi_gian_dat: "",
    ghi_chu: "",
  });
  // Modal chi tiết bàn ăn
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await fetchBanAnList();
        console.log("API bàn ăn trả về:", data);
        setBanAnList(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error("Không thể tải danh sách bàn ăn từ server!");
        console.error("Lỗi API bàn ăn:", err);
        setBanAnList([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Handle switch (toggle status)
  const handleToggle = (ban: any) => {
    if (ban.trang_thai !== "dang_phuc_vu") {
      // Chưa đặt → Đặt: mở modal
      setSelectedBan(ban);
      setForm({
        ten_khach: "",
        so_dien_thoai: "",
        thoi_gian_dat: "",
        ghi_chu: "",
      });
      setModalOpen(true);
    } else {
      // Đã đặt → Chưa đặt: hỏi xác nhận hủy
      setSelectedBan(ban);
      setCancelDialogOpen(true);
    }
  };

  // Đặt bàn
  const handleDatBan = () => {
    if (!form.ten_khach || !form.so_dien_thoai || !form.thoi_gian_dat) {
      toast.error("Vui lòng nhập đủ thông tin bắt buộc!");
      return;
    }
    // Ràng buộc: thời gian đặt phải lớn hơn thời gian hiện tại
    const now = new Date();
    const thoiGianDat = new Date(form.thoi_gian_dat);
    if (isNaN(thoiGianDat.getTime()) || thoiGianDat <= now) {
      toast.error("Thời gian đặt phải lớn hơn hiện tại!");
      return;
    }
    // Gọi API đặt bàn
    axios.post("http://localhost:8000/api/post-dat-ban", {
      id_ban_an: selectedBan.id_ban_an,
      ten_khach: form.ten_khach,
      so_dien_thoai: form.so_dien_thoai,
      thoi_gian_dat: form.thoi_gian_dat,
      ghi_chu: form.ghi_chu,
    })
      .then(res => {
        toast.success("Đặt bàn thành công!");
        setModalOpen(false);
        setSelectedBan(null);
        // Reload lại danh sách bàn để lấy thông tin khách mới
        fetchBanAnList().then(data => setBanAnList(Array.isArray(data) ? data : []));
      })
      .catch(err => {
        toast.error("Lỗi đặt bàn!");
        console.error("Lỗi API đặt bàn:", err);
      });
  };

  // Hủy đặt bàn
  const handleHuyDatBan = () => {
    setBanAnList((prev) =>
      prev.map((b) =>
        b.id_ban_an === selectedBan.id_ban_an
          ? { ...b, trang_thai: "con_trong", dat_ban: null }
          : b
      )
    );
    setCancelDialogOpen(false);
    setSelectedBan(null);
    toast.success("Đã hủy đặt bàn!");
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-bold mb-4">Danh sách bàn ăn</h2>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Mã bàn</TableCell>
              <TableCell>Sức chứa</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Khách</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {banAnList.map((ban) => (
              <TableRow key={ban.id_ban_an} hover style={{ cursor: "pointer" }} onClick={() => { setSelectedBan(ban); setDetailModalOpen(true); }}>
                <TableCell>{ban.ten_ban}</TableCell>
                <TableCell>{ban.suc_chua}</TableCell>
                <TableCell>
                  <Switch
                    checked={ban.trang_thai === "dang_phuc_vu"}
                    color="success"
                    onChange={e => { e.stopPropagation(); handleToggle(ban); }}
                  />
                  <span className={`ml-2 text-sm font-medium ${ban.trang_thai === "dang_phuc_vu" ? "text-green-600" : "text-gray-500"}`}>
                    {ban.trang_thai === "dang_phuc_vu" ? "Đang phục vụ" : "Trống"}
                  </span>
                </TableCell>
                  <TableCell>
                    {ban.trang_thai === "dang_phuc_vu" && ban.dat_ban ? (
                      <span>{ban.dat_ban.ten_khach} ({ban.dat_ban.so_dien_thoai})</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Modal chi tiết bàn ăn */}
      <Dialog open={detailModalOpen && !!selectedBan} onClose={() => setDetailModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Chi tiết bàn ăn</DialogTitle>
        <DialogContent>
          {selectedBan && (
            <div className="space-y-3">
              <div><strong>Mã bàn:</strong> {selectedBan.ten_ban}</div>
              <div><strong>Sức chứa:</strong> {selectedBan.suc_chua}</div>
              <div><strong>Trạng thái:</strong> <span className={selectedBan.trang_thai === "dang_phuc_vu" ? "text-green-600" : "text-gray-500"}>{selectedBan.trang_thai === "dang_phuc_vu" ? "Đang phục vụ" : "Trống"}</span></div>
              {selectedBan.trang_thai === "dang_phuc_vu" && selectedBan.dat_ban ? (
                <>
                  <div><strong>Mã đặt bàn:</strong> {selectedBan.dat_ban.id_dat_ban}</div>
                  <div><strong>Tên khách:</strong> {selectedBan.dat_ban.ten_khach}</div>
                  <div><strong>SĐT khách:</strong> {selectedBan.dat_ban.so_dien_thoai}</div>
                  <div><strong>Thời gian đặt:</strong> {selectedBan.dat_ban.thoi_gian_dat.replace('T', ' ')}</div>
                  {selectedBan.dat_ban.ghi_chu && <div><strong>Ghi chú:</strong> {selectedBan.dat_ban.ghi_chu}</div>}
                  <Button color="error" variant="contained" onClick={() => { setDetailModalOpen(false); setCancelDialogOpen(true); }}>Hủy đặt bàn</Button>
                </>
              ) : (
                <Button variant="contained" color="primary" onClick={() => { setDetailModalOpen(false); setSelectedBan(selectedBan); setModalOpen(true); }}>Đặt bàn</Button>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailModalOpen(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      {/* Modal Đặt bàn */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
        <DialogTitle>Đặt bàn</DialogTitle>
        <DialogContent>
          <TextField
            label="Tên khách *"
            fullWidth
            margin="dense"
            value={form.ten_khach}
            onChange={(e) => setForm({ ...form, ten_khach: e.target.value })}
          />
          <TextField
            label="SĐT *"
            fullWidth
            margin="dense"
            value={form.so_dien_thoai}
            onChange={(e) => setForm({ ...form, so_dien_thoai: e.target.value })}
          />
          <TextField
            label="Thời gian đặt *"
            type="datetime-local"
            fullWidth
            margin="dense"
            value={form.thoi_gian_dat}
            onChange={(e) => setForm({ ...form, thoi_gian_dat: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Ghi chú"
            fullWidth
            margin="dense"
            value={form.ghi_chu}
            onChange={(e) => setForm({ ...form, ghi_chu: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalOpen(false)}>Hủy</Button>
          <Button onClick={handleDatBan} variant="contained" color="primary">
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal xác nhận hủy đặt */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Xác nhận hủy đặt bàn</DialogTitle>
        <DialogContent>
          Bạn có chắc chắn muốn hủy đặt bàn này? Thông tin khách sẽ bị xóa.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleHuyDatBan} color="error" variant="contained">
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default BanAnPage;
