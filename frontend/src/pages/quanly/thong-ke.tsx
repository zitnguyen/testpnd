import { useState } from "react";
import { Card, CardContent, Typography, Select, MenuItem, InputLabel, FormControl, Box, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import { FaMoneyBillWave, FaShoppingCart, FaStore } from "react-icons/fa";

const stores = [
  { id: 1, name: "Cửa hàng A" },
  { id: 2, name: "Cửa hàng B" },
  { id: 3, name: "Cửa hàng C" },
];

const trendingMenus = [
  {
    name: "Medium Spicy Spaghetti Italiano",
    price: "$5.6",
    orders: 89,
    img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=64&q=80"
  },
  {
    name: "Watermelon juice with ice",
    price: "$5.6",
    orders: 89,
    img: "https://images.unsplash.com/photo-1464306076886-debede6bbf09?auto=format&fit=crop&w=64&q=80"
  },
  {
    name: "Chicken curry special with cucumber",
    price: "$5.6",
    orders: 89,
    img: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=64&q=80"
  },
  {
    name: "Italiano Pizza With Garlic",
    price: "$5.6",
    orders: 89,
    img: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=64&q=80"
  },
  {
    name: "Tuna Soup spinach with himalaya salt",
    price: "$5.6",
    orders: 89,
    img: "https://images.unsplash.com/photo-1523987355523-c7b5b0723c6a?auto=format&fit=crop&w=64&q=80"
  },
];

export default function ThongKeDonHang() {
  const [storeFilter, setStoreFilter] = useState("");
  const [filterType, setFilterType] = useState("month");
  const [dateRange, setDateRange] = useState({ from: "2025-10-01", to: "2025-10-13" });

  // Dữ liệu cứng demo, thay đổi theo filter
  const stats = {
    revenue: filterType === "day" ? 12000000 : filterType === "month" ? 320000000 : 4200000000,
    orders: filterType === "day" ? 120 : filterType === "month" ? 3200 : 42000,
    success: filterType === "day" ? 110 : filterType === "month" ? 3000 : 40000,
    cancel: filterType === "day" ? 10 : filterType === "month" ? 200 : 1500,
    bestStore: stores[1].name,
    worstStore: stores[2].name,
  };

  // Dữ liệu cứng cho biểu đồ doanh thu
  const chartLabels = filterType === "day"
    ? ["0h", "4h", "8h", "12h", "16h", "20h", "24h"]
    : filterType === "month"
      ? ["Tuần 1", "Tuần 2", "Tuần 3", "Tuần 4"]
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: "Income",
        data: filterType === "day"
          ? [1, 2, 3, 4, 3, 2, 1].map(x => x * 2000000)
          : filterType === "month"
            ? [8, 10, 6, 8].map(x => x * 40000000)
            : [400, 600, 1000, 700, 800, 900, 600, 800, 1000, 900, 1100, 1200].map(x => x * 1000),
        fill: true,
        backgroundColor: "rgba(255,99,132,0.2)",
        borderColor: "#ff5e62",
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      <h2 className="text-2xl font-bold mb-6">Thống kê</h2>
      {/* Filter bar */}
      <Box className="flex flex-col md:flex-row gap-4 mb-6 items-center">
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="store-filter-label">Cửa hàng</InputLabel>
          <Select
            labelId="store-filter-label"
            value={storeFilter}
            label="Cửa hàng"
            onChange={e => setStoreFilter(e.target.value)}
            displayEmpty
          >
            <MenuItem value="">Tất cả cửa hàng</MenuItem>
            {stores.map(s => (
              <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel id="filter-type-label">Kiểu lọc</InputLabel>
          <Select
            labelId="filter-type-label"
            value={filterType}
            label="Kiểu lọc"
            onChange={e => setFilterType(e.target.value)}
          >
            <MenuItem value="day">Ngày</MenuItem>
            <MenuItem value="month">Tháng</MenuItem>
            <MenuItem value="year">Năm</MenuItem>
          </Select>
        </FormControl>
        <TextField
          type="date"
          size="small"
          label="Từ ngày"
          value={dateRange.from}
          onChange={e => setDateRange({ ...dateRange, from: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          type="date"
          size="small"
          label="Đến ngày"
          value={dateRange.to}
          onChange={e => setDateRange({ ...dateRange, to: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      {/* Card số liệu */}
      <Grid container spacing={3} className="mb-6">
  <Grid item xs={12} md={4}>
          <Box className="rounded-xl shadow-lg p-5 bg-gradient-to-tr from-pink-400 to-orange-300 text-white flex flex-col items-center">
            <FaMoneyBillWave size={32} className="mb-2" />
            <Typography variant="h5" className="font-bold">{stats.revenue.toLocaleString()} đ</Typography>
            <Typography variant="body2">Doanh thu</Typography>
          </Box>
        </Grid>
  <Grid item xs={12} md={4}>
          <Box className="rounded-xl shadow-lg p-5 bg-gradient-to-tr from-blue-400 to-purple-300 text-white flex flex-col items-center">
            <FaShoppingCart size={32} className="mb-2" />
            <Typography variant="h5" className="font-bold">{stats.orders}</Typography>
            <Typography variant="body2">Tổng số đơn hàng</Typography>
            <Box className="flex gap-2 mt-2">
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Thành công: {stats.success}</span>
              <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">Hủy: {stats.cancel}</span>
            </Box>
          </Box>
        </Grid>
  <Grid item xs={12} md={4}>
          <Box className="rounded-xl shadow-lg p-5 bg-gradient-to-tr from-yellow-400 to-orange-300 text-white flex flex-col items-center">
            <FaStore size={32} className="mb-2" />
            <Typography variant="body2">Cửa hàng doanh thu cao nhất</Typography>
            <Typography variant="h6" className="font-bold">{stats.bestStore}</Typography>
            <Typography variant="body2" className="mt-2">Cửa hàng doanh thu thấp nhất</Typography>
            <Typography variant="h6" className="font-bold">{stats.worstStore}</Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Biểu đồ doanh thu */}
      <Card className="rounded-xl shadow-md mb-8">
        <CardContent>
          <div className="flex justify-between items-center mb-2">
            <Typography variant="h6" className="font-bold">Biểu đồ doanh thu</Typography>
            <span className="text-sm text-gray-500">{filterType === "day" ? "Theo ngày" : filterType === "month" ? "Theo tháng" : "Theo năm"}</span>
          </div>
          {/* Nếu đã cài react-chartjs-2 thì dùng <Line data={chartData} /> */}
          <div className="bg-white rounded-lg p-2">
            <Typography variant="h4" color="primary">{stats.revenue.toLocaleString()} đ</Typography>
            {/* <Line data={chartData} /> */}
            <img src="https://i.imgur.com/1Q9Z1ZB.png" alt="chart" className="w-full h-40 object-contain" />
            <div className="flex gap-2 mt-2 justify-center">
              {chartLabels.map(label => (
                <span key={label} className="px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs font-semibold">{label}</span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
