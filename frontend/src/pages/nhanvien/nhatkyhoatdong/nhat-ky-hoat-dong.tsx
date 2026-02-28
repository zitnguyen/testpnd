import { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  TextField,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Pagination,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// ...
import useActivityLogs, {
  ActivityLogFilters,
} from "../../../hooks/useActivityLogs";

const NhatKyHoatDong = () => {
  const navigate = useNavigate();
  // Local filter states
  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [idLog, setIdLog] = useState("");
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const rowsPerPage = 15;
  // Hook quản lý tải dữ liệu
  const { logs, loading, error, reload } = useActivityLogs({ auto: true });

  // Xây dựng params gửi lên server
  const buildFilters = useCallback((): ActivityLogFilters => {
    return {
      keyword: keyword.trim() || undefined,
      id_log: idLog.trim() || undefined,
      user_id: userId.trim() || undefined,
      user_name: userName.trim() || undefined,
      email: email.trim() || undefined,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      action_type: typeFilter !== "all" ? typeFilter : undefined,
    };
  }, [keyword, idLog, userId, userName, email, startDate, endDate, typeFilter]);

  const runSearch = useCallback(() => {
    const params = buildFilters();
    const hasAny = Object.values(params).some(
      (v) => v !== undefined && v !== ""
    );
    if (hasAny) reload(params);
    else reload();
  }, [buildFilters, reload]);

  // Khi filter thay đổi không tự fetch để tránh spam: chỉ submit form hoặc bấm Làm mới
  // Backend đã thực hiện lọc -> filtered = logs
  const filtered = useMemo(() => logs, [logs]);

  const paginated = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const reset = () => {
    setKeyword("");
    setTypeFilter("all");
    setIdLog("");
    setUserId("");
    setUserName("");
    setEmail("");
    setPage(1);
    setStartDate("");
    setEndDate("");
    reload();
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            variant="outlined"
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/admin/staff")}
          >
            Quay lại
          </Button>
          <h1 className="text-xl font-bold">Nhật ký hoạt động</h1>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={runSearch}
            disabled={loading}
          >
            Làm mới
          </Button>
          <Button variant="text" size="small" onClick={reset}>
            Đặt lại
          </Button>
        </div>
      </div>
      <Paper variant="outlined" className="p-4">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-wrap gap-4 items-center"
        >
          <TextField
            size="small"
            label="Từ khóa chung"
            placeholder="Hành động, chi tiết, ngày, ..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField
            size="small"
            label="ID log"
            value={idLog}
            onChange={(e) => setIdLog(e.target.value)}
            sx={{ width: 110 }}
          />
          <TextField
            size="small"
            label="User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            sx={{ width: 110 }}
          />
          <TextField
            size="small"
            label="Tên người dùng"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            sx={{ width: 180 }}
          />
          <TextField
            size="small"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ width: 200 }}
          />
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Loại hành động</InputLabel>
            <Select
              label="Loại hành động"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="all">Tất cả</MenuItem>
              <MenuItem value="thêm">Thêm</MenuItem>
              <MenuItem value="xóa">Xóa</MenuItem>
              <MenuItem value="cập nhật">Cập nhật</MenuItem>
              <MenuItem value="đổi trạng thái">Đổi trạng thái</MenuItem>
              <MenuItem value="đổi mật khẩu">Đổi mật khẩu</MenuItem>
            </Select>
          </FormControl>
          <TextField
            size="small"
            label="Từ ngày"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ width: 150 }}
          />
          <TextField
            size="small"
            label="Đến ngày"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ width: 150 }}
          />
          <IconButton
            type="submit"
            color="primary"
            size="small"
            sx={{ mt: { xs: 0 } }}
          >
            <SearchIcon />
          </IconButton>
          <div className="text-sm text-gray-600 ml-auto pr-2 whitespace-nowrap">
            Tổng {filtered.length} mục
          </div>
        </form>
        {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
      </Paper>
      <Paper variant="outlined">
        <TableContainer sx={{ maxHeight: "70vh" }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>ID log</TableCell>
                <TableCell>User ID</TableCell>
                <TableCell>Tên người dùng</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Hành động</TableCell>
                <TableCell>Chi tiết</TableCell>
                <TableCell>Thời gian</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8}>Đang tải...</TableCell>
                </TableRow>
              ) : paginated.length ? (
                paginated.map((log, idx) => (
                  <TableRow key={log.id_nhat_ky} hover>
                    <TableCell>{(page - 1) * rowsPerPage + idx + 1}</TableCell>
                    <TableCell>{log.id_nhat_ky}</TableCell>
                    <TableCell>{log.id_tai_khoan}</TableCell>
                    <TableCell>{log.tai_khoan?.ho_ten || "—"}</TableCell>
                    <TableCell>{log.tai_khoan?.email || "—"}</TableCell>
                    <TableCell>{log.hanh_dong}</TableCell>
                    <TableCell>{log.chi_tiet}</TableCell>
                    <TableCell>
                      {new Date(log.created_at).toLocaleString("vi-VN")}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8}>Không có dữ liệu</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <div className="flex justify-between items-center p-3 text-sm text-gray-600 flex-wrap gap-2">
          <span className="pr-4">
            Trang {page}/{totalPages}
          </span>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, p) => setPage(p)}
            size="small"
          />
        </div>
      </Paper>
    </div>
  );
};

export default NhatKyHoatDong;
