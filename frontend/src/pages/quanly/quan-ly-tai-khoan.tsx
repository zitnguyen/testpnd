import { useState } from "react";
import { Button, FormControl, InputLabel, Select, MenuItem, TextField } from "@mui/material";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";

const accounts = [
  {
    id: 1,
    hoTen: "Nguyễn Văn A",
    email: "a@company.com",
    sdt: "0901234567",
    cuaHang: "Cửa hàng Alpha",
    doanhNghiep: "Công ty Alpha",
    ngayTao: "2023-01-10",
    trangThai: true,
  },
  {
    id: 2,
    hoTen: "Trần Thị B",
    email: "b@company.com",
    sdt: "0912345678",
    cuaHang: "Cửa hàng Beta",
    doanhNghiep: "Công ty Beta",
    ngayTao: "2023-02-15",
    trangThai: false,
  },
  {
    id: 3,
    hoTen: "Lê Văn C",
    email: "c@company.com",
    sdt: "0923456789",
    cuaHang: "Cửa hàng Gamma",
    doanhNghiep: "Tập đoàn Gamma",
    ngayTao: "2023-03-20",
    trangThai: true,
  },
];

export default function QuanLyTaiKhoan() {
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newAccount, setNewAccount] = useState({
    hoTen: "",
    email: "",
    sdt: "",
    cuaHang: "",
    doanhNghiep: "",
    ngayTao: "",
    trangThai: true,
  });

  // State cho dialog và tài khoản đang thao tác
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountToDelete, setAccountToDelete] = useState(null);
  const [accountToToggle, setAccountToToggle] = useState(null);
  const [editAccount, setEditAccount] = useState({
    hoTen: "",
    email: "",
    sdt: "",
    cuaHang: "",
    doanhNghiep: "",
    ngayTao: "",
    trangThai: true,
  });

  // Thêm tài khoản
  const handleAddSubmit = () => {
    accounts.push({
      id: accounts.length + 1,
      ...newAccount,
    });
    setAddDialogOpen(false);
    setNewAccount({
      hoTen: "",
      email: "",
      sdt: "",
      cuaHang: "",
      doanhNghiep: "",
      ngayTao: "",
      trangThai: true,
    });
  };

  // Sửa tài khoản
  const handleEditClick = (acc) => {
    setSelectedAccount(acc);
    setEditAccount({ ...acc });
    setEditDialogOpen(true);
  };
  const handleEditSubmit = () => {
    const idx = accounts.findIndex(a => a.id === selectedAccount.id);
    if (idx !== -1) {
      accounts[idx] = { ...accounts[idx], ...editAccount };
    }
    setEditDialogOpen(false);
    setSelectedAccount(null);
  };

  // Xóa tài khoản
  const handleDeleteClick = (acc) => {
    setAccountToDelete(acc);
    setDeleteDialogOpen(true);
  };
  const handleDeleteConfirm = () => {
    const idx = accounts.findIndex(a => a.id === accountToDelete.id);
    if (idx !== -1) {
      accounts.splice(idx, 1);
    }
    setDeleteDialogOpen(false);
    setAccountToDelete(null);
  };

  // Đổi trạng thái
  const handleToggleStatusClick = (acc) => {
    setAccountToToggle(acc);
    setStatusDialogOpen(true);
  };
  const handleToggleStatusConfirm = () => {
    const idx = accounts.findIndex(a => a.id === accountToToggle.id);
    if (idx !== -1) {
      accounts[idx].trangThai = !accounts[idx].trangThai;
    }
    setStatusDialogOpen(false);
    setAccountToToggle(null);
  };

  const filteredAccounts = accounts.filter(acc => {
    const matchSearch =
      search.trim() === "" ||
      acc.hoTen.toLowerCase().includes(search.toLowerCase()) ||
      acc.email.toLowerCase().includes(search.toLowerCase()) ||
      acc.sdt.includes(search);
    const matchStore = !storeFilter || acc.cuaHang === storeFilter;
    const matchStatus = statusFilter === "all" || (statusFilter === "active" ? acc.trangThai : !acc.trangThai);
    return matchSearch && matchStore && matchStatus;
  });

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Quản lý tài khoản chủ cửa hàng</h2>
        <div className="flex gap-2">
          <Button variant="contained" color="primary" onClick={() => setAddDialogOpen(true)}>Thêm</Button>
        </div>
        {/* Add Dialog */}
        <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} fullWidth>
          <DialogTitle>Thêm tài khoản chủ cửa hàng</DialogTitle>
          <DialogContent>
            <TextField margin="dense" label="Họ và tên *" fullWidth variant="outlined" value={newAccount.hoTen} onChange={e => setNewAccount({ ...newAccount, hoTen: e.target.value })} />
            <TextField margin="dense" label="Email *" type="email" fullWidth variant="outlined" value={newAccount.email} onChange={e => setNewAccount({ ...newAccount, email: e.target.value })} />
            <TextField margin="dense" label="Số điện thoại *" fullWidth variant="outlined" value={newAccount.sdt} onChange={e => setNewAccount({ ...newAccount, sdt: e.target.value })} />
            <TextField margin="dense" label="Cửa hàng *" fullWidth variant="outlined" value={newAccount.cuaHang} onChange={e => setNewAccount({ ...newAccount, cuaHang: e.target.value })} />
            <TextField margin="dense" label="Doanh nghiệp *" fullWidth variant="outlined" value={newAccount.doanhNghiep} onChange={e => setNewAccount({ ...newAccount, doanhNghiep: e.target.value })} />
            <TextField margin="dense" label="Ngày tạo" type="date" fullWidth variant="outlined" value={newAccount.ngayTao} onChange={e => setNewAccount({ ...newAccount, ngayTao: e.target.value })} InputLabelProps={{ shrink: true }} />
            <FormControl fullWidth margin="dense">
              <InputLabel>Trạng thái</InputLabel>
              <Select value={newAccount.trangThai ? "true" : "false"} label="Trạng thái" onChange={e => setNewAccount({ ...newAccount, trangThai: e.target.value === "true" })}>
                <MenuItem value="true">Đang hoạt động</MenuItem>
                <MenuItem value="false">Tạm khóa</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleAddSubmit} variant="contained" color="primary">Thêm</Button>
          </DialogActions>
        </Dialog>
      </div>
      <div className="mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <TextField
            placeholder="Tìm kiếm theo tên, email, số điện thoại..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            size="small"
            className="min-w-[250px]"
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Cửa hàng</InputLabel>
            <Select
              value={storeFilter}
              label="Cửa hàng"
              onChange={e => setStoreFilter(e.target.value)}
            >
              <MenuItem value="">Tất cả</MenuItem>
              {[...new Set(accounts.map(a => a.cuaHang))].map(ch => (
                <MenuItem key={ch} value={ch}>{ch}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={statusFilter}
              label="Trạng thái"
              onChange={e => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">Tất cả trạng thái</MenuItem>
              <MenuItem value="active">Đang hoạt động</MenuItem>
              <MenuItem value="inactive">Tạm khóa</MenuItem>
            </Select>
          </FormControl>
          <div className="ml-auto text-sm text-gray-500">
            Hiển thị {filteredAccounts.length} / {accounts.length} tài khoản
          </div>
        </div>
      </div>
      <div className="rounded-md overflow-hidden shadow-sm">
        <table className="min-w-full text-left bg-white rounded-lg overflow-hidden">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">STT</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Cửa hàng</th>
              <th className="px-4 py-3">Doanh nghiệp</th>
              <th className="px-4 py-3">Ngày tạo</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredAccounts.length > 0 ? (
              filteredAccounts.map((acc, idx) => (
                <tr key={acc.id} className="border-t">
                  <td className="px-4 py-3">{idx + 1}</td>
                  <td className="px-4 py-3">{acc.hoTen}</td>
                  <td className="px-4 py-3">{acc.email}</td>
                  <td className="px-4 py-3">{acc.sdt}</td>
                  <td className="px-4 py-3">{acc.cuaHang}</td>
                  <td className="px-4 py-3">{acc.doanhNghiep}</td>
                  <td className="px-4 py-3">{acc.ngayTao}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${acc.trangThai ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {acc.trangThai ? "Đang hoạt động" : "Tạm khóa"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {/* Đổi trạng thái */}
                    <span
                      className={`inline-flex items-center justify-center rounded-md mr-2 px-2 py-1 cursor-pointer ${acc.trangThai ? "bg-yellow-300" : "bg-red-200"}`}
                      title={acc.trangThai ? "Đang hoạt động" : "Tạm khóa"}
                      onClick={() => handleToggleStatusClick(acc)}
                    >
                      {acc.trangThai ? (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-black">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12C2.25 12 6.75 4.5 12 4.5c5.25 0 9.75 7.5 9.75 7.5s-4.5 7.5-9.75 7.5c-5.25 0-9.75-7.5-9.75-7.5z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-black">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M9.88 9.88A3 3 0 0112 9c1.66 0 3 1.34 3 3 0 .47-.11.91-.29 1.3m-2.59 2.59A3 3 0 019 12c0-.47.11-.91.29-1.3m2.59-2.59A3 3 0 0115 12c0 1.66-1.34 3-3 3-.47 0-.91-.11-1.3-.29" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12C2.25 12 6.75 4.5 12 4.5c2.13 0 4.13.98 5.81 2.5M21.75 12s-4.5 7.5-9.75 7.5c-2.13 0-4.13-.98-5.81-2.5" />
                        </svg>
                      )}
                    </span>
                    {/* Sửa */}
                    <span
                      className="inline-flex items-center justify-center rounded-md bg-blue-100 px-2 py-1 mr-2 cursor-pointer"
                      title="Sửa tài khoản"
                      onClick={() => handleEditClick(acc)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-blue-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 5.487a2.1 2.1 0 112.97 2.97L8.5 19.789l-4 1 1-4 11.362-11.302z" />
                      </svg>
                    </span>
                    {/* Xóa */}
                    <span
                      className="inline-flex items-center justify-center rounded-md bg-red-100 px-2 py-1 cursor-pointer"
                      title="Xóa tài khoản"
                      onClick={() => handleDeleteClick(acc)}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-red-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </span>
                  </td>
      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth>
        <DialogTitle>Chỉnh sửa tài khoản</DialogTitle>
        <DialogContent>
          <TextField margin="dense" label="Họ và tên" fullWidth variant="outlined" value={editAccount.hoTen} onChange={e => setEditAccount({ ...editAccount, hoTen: e.target.value })} />
          <TextField margin="dense" label="Email" type="email" fullWidth variant="outlined" value={editAccount.email} onChange={e => setEditAccount({ ...editAccount, email: e.target.value })} />
          <TextField margin="dense" label="Số điện thoại" fullWidth variant="outlined" value={editAccount.sdt} onChange={e => setEditAccount({ ...editAccount, sdt: e.target.value })} />
          <TextField margin="dense" label="Cửa hàng" fullWidth variant="outlined" value={editAccount.cuaHang} onChange={e => setEditAccount({ ...editAccount, cuaHang: e.target.value })} />
          <TextField margin="dense" label="Doanh nghiệp" fullWidth variant="outlined" value={editAccount.doanhNghiep} onChange={e => setEditAccount({ ...editAccount, doanhNghiep: e.target.value })} />
          <TextField margin="dense" label="Ngày tạo" type="date" fullWidth variant="outlined" value={editAccount.ngayTao} onChange={e => setEditAccount({ ...editAccount, ngayTao: e.target.value })} InputLabelProps={{ shrink: true }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleEditSubmit} variant="contained" color="primary">Lưu</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>
          Bạn có chắc chắn muốn xóa tài khoản <strong>{accountToDelete?.hoTen}</strong>? Hành động này không thể hoàn tác.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleDeleteConfirm} color="error">Xóa</Button>
        </DialogActions>
      </Dialog>

      {/* Status Toggle Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
        <DialogTitle>{accountToToggle?.trangThai ? "Tạm khóa tài khoản" : "Kích hoạt tài khoản"}</DialogTitle>
        <DialogContent>
          Bạn có chắc muốn {accountToToggle?.trangThai ? "tạm khóa" : "kích hoạt"} tài khoản <strong>{accountToToggle?.hoTen}</strong>?
          {accountToToggle?.trangThai && (
            <span className="block mt-2 text-red-500">Tài khoản sẽ không thể đăng nhập khi bị tạm khóa.</span>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Hủy</Button>
          <Button onClick={handleToggleStatusConfirm} color="primary" variant="contained">Xác nhận</Button>
        </DialogActions>
      </Dialog>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-500">Không tìm thấy tài khoản phù hợp</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
