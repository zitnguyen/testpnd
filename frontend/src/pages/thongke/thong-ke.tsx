import CustomBreadcrumbs from "../../components/admin/duongdan/duong-dan-tuy-chinh";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import {
  layTongSoMonAn,
  layTongDoanhThu,
  layTongSoDonHang,
  layTongSoNhanVien,
  layMonAnThinhHanh,
  layDoanhThuHangThang,
  layDanhSachNam,
} from "@/api/thong-ke-api";
import { layTatCaDanhMuc } from "@/api/danh-muc-api";

import { base_url_img } from "../../config/axios";
import { ChevronDown } from "lucide-react";

import { DanhMuc } from "@/types/types";

const chartData = {
  "2024": {
    "All Food": [
      { name: "Jan", value: 600 },
      { name: "Feb", value: 500 },
      { name: "Mar", value: 1000 },
      { name: "Apr", value: 300 },
      { name: "May", value: 400 },
      { name: "Jun", value: 200 },
      { name: "Jul", value: 600 },
      { name: "Aug", value: 450 },
      { name: "Sep", value: 700 },
      { name: "Oct", value: 800 },
      { name: "Nov", value: 900 },
      { name: "Dec", value: 850 },
    ],
    Food: [
      { name: "Jan", value: 300 },
      { name: "Feb", value: 400 },
      { name: "Mar", value: 800 },
      { name: "Apr", value: 200 },
      { name: "May", value: 350 },
      { name: "Jun", value: 150 },
      { name: "Jul", value: 400 },
      { name: "Aug", value: 300 },
      { name: "Sep", value: 500 },
      { name: "Oct", value: 600 },
      { name: "Nov", value: 700 },
      { name: "Dec", value: 650 },
    ],
    Beverages: [
      { name: "Jan", value: 200 },
      { name: "Feb", value: 100 },
      { name: "Mar", value: 200 },
      { name: "Apr", value: 100 },
      { name: "May", value: 50 },
      { name: "Jun", value: 50 },
      { name: "Jul", value: 200 },
      { name: "Aug", value: 150 },
      { name: "Sep", value: 200 },
      { name: "Oct", value: 200 },
      { name: "Nov", value: 200 },
      { name: "Dec", value: 200 },
    ],
  },
  "2025": {
    "All Food": [
      { name: "Jan", value: 700 },
      { name: "Feb", value: 600 },
      { name: "Mar", value: 900 },
      { name: "Apr", value: 400 },
      { name: "May", value: 500 },
      { name: "Jun", value: 300 },
      { name: "Jul", value: 700 },
      { name: "Aug", value: 550 },
      { name: "Sep", value: 800 },
      { name: "Oct", value: 900 },
      { name: "Nov", value: 1000 },
      { name: "Dec", value: 950 },
    ],
    Food: [
      { name: "Jan", value: 400 },
      { name: "Feb", value: 500 },
      { name: "Mar", value: 700 },
      { name: "Apr", value: 300 },
      { name: "May", value: 450 },
      { name: "Jun", value: 250 },
      { name: "Jul", value: 500 },
      { name: "Aug", value: 400 },
      { name: "Sep", value: 600 },
      { name: "Oct", value: 700 },
      { name: "Nov", value: 800 },
      { name: "Dec", value: 750 },
    ],
    Beverages: [
      { name: "Jan", value: 300 },
      { name: "Feb", value: 200 },
      { name: "Mar", value: 200 },
      { name: "Apr", value: 100 },
      { name: "May", value: 50 },
      { name: "Jun", value: 50 },
      { name: "Jul", value: 200 },
      { name: "Aug", value: 150 },
      { name: "Sep", value: 200 },
      { name: "Oct", value: 200 },
      { name: "Nov", value: 200 },
      { name: "Dec", value: 200 },
    ],
  },
};

export default function ThongKe() {
  const [year, setYear] = useState<string>("2025");
  const [allYears, setAllYears] = useState<Array<number | string>>([]);
  const [typeCategory, setTypeCategory] = useState<number>(0);

  const [totalMenus, setTotalMenus] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [totalEmployees, setTotalEmployees] = useState<number>(0);
  const [trendingMenus, setTrendingMenus] = useState<any[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<
    Array<{ name: string; value: number }>
  >([]);
  const [totalYearRevenue, setTotalYearRevenue] = useState<number>(0);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState(true);

  // đọc lần lượt theo các đường “data.*” hoặc “du_lieu.*”
  const pick = <T,>(obj: any, ...paths: string[]): T | undefined =>
    paths.reduce<any>((acc, p) => {
      if (acc !== undefined) return acc;
      return p.split(".").reduce<any>((o, k) => (o ? o[k] : undefined), obj);
    }, undefined);

  const fetchData = async () => {
    setLoading(true);

    const menusRes = await layTongSoMonAn();
    setTotalMenus(
      Number(
        pick<number>(
          menusRes,
          "data.totalMenus",
          "du_lieu.totalMenus",
          "totalMenus"
        ) ?? 0
      )
    );

    const revRes = await layTongDoanhThu();
    setTotalRevenue(
      Number(
        pick<number>(
          revRes,
          "data.totalRevenue",
          "du_lieu.totalRevenue",
          "totalRevenue"
        ) ?? 0
      )
    );

    const ordersRes = await layTongSoDonHang();
    setTotalOrders(
      Number(
        pick<number>(
          ordersRes,
          "data.totalOrders",
          "du_lieu.totalOrders",
          "totalOrders"
        ) ?? 0
      )
    );

    const empRes = await layTongSoNhanVien();
    setTotalEmployees(
      Number(
        pick<number>(
          empRes,
          "data.totalEmployees",
          "du_lieu.totalEmployees",
          "totalEmployees"
        ) ?? 0
      )
    );

    const yearsRes = await layDanhSachNam();
    setAllYears(
      pick<any[]>(yearsRes, "data.years", "du_lieu.years", "years") ?? []
    );

    const trendingRes = await layMonAnThinhHanh();
    setTrendingMenus(
      pick<any[]>(
        trendingRes,
        "data.trendingMenus",
        "du_lieu.trendingMenus",
        "data",
        "du_lieu"
      ) ?? []
    );

    const cateRes = await layTatCaDanhMuc();
    // BE có thể trả {du_lieu: []} hoặc {data: []}
    setCategories(
      (pick<any[]>(cateRes, "du_lieu", "data", "items") ?? []) as DanhMuc[]
    );

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const fetchMonthlyRevenue = async () => {
      const res = await layDoanhThuHangThang(year, typeCategory);
      const list =
        pick<any[]>(
          res,
          "data.monthlyRevenue",
          "du_lieu.monthlyRevenue",
          "data",
          "du_lieu"
        ) ?? [];
      setMonthlyRevenue(Array.isArray(list) ? list : []);
      setTotalYearRevenue(
        Number(
          pick<number>(
            res,
            "data.totalYearRevenue",
            "du_lieu.totalYearRevenue"
          ) ??
            (Array.isArray(list)
              ? list.reduce((s, i) => s + Number(i?.value || 0), 0)
              : 0)
        )
      );
    };

    fetchMonthlyRevenue();
  }, [year, typeCategory]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[550px]">
        <span className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-400 border-solid"></span>
        <span className="ml-4 text-orange-500 text-xl font-semibold">
          Đang tải dữ liệu...
        </span>
      </div>
    );
  }

  return (
    <div className="px-8 py-6">
      <CustomBreadcrumbs children={{ item: "Thống kê" }} />
      {/* Top cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex items-center gap-4 shadow">
          <div className="text-3xl font-bold text-white">{totalMenus}</div>
          <div className="text-white opacity-80">món ăn</div>
        </div>
        <div className="bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex items-center gap-4 shadow">
          <div className="text-3xl font-bold text-white">
            {Number(totalRevenue).toLocaleString("vi-VN", {
              style: "currency",
              currency: "VND",
            })}
          </div>
          <div className="text-white opacity-80">Tổng doanh thu</div>
        </div>
        <div className="bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex items-center gap-4 shadow">
          <div className="text-3xl font-bold text-white">{totalOrders}</div>
          <div className="text-white opacity-80">đơn hàng</div>
        </div>
        <div className="bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex items-center gap-4 shadow">
          <div className="text-3xl font-bold text-white">{totalEmployees}</div>
          <div className="text-white opacity-80">nhân viên</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-8">
        {/* Trending Menus */}
        <div className="bg-white rounded-2xl p-6 shadow col-span-1">
          <div className="font-bold text-lg mb-[24px]">Món ăn nổi bật</div>
          <ul>
            {trendingMenus?.map((item: any, idx: number) => (
              <li key={idx} className="flex items-center gap-3 mb-4">
                <span className="font-bold text-gray-400 w-6">#{idx + 1}</span>
                <img
                  src={`${base_url_img}${item.mon_an.url_hinh}`}
                  alt={item.mon_an.ten_mon_an}
                  className="rounded-full w-12 h-12 object-cover border"
                />
                <div className="flex-1">
                  <div className="font-semibold text-sm">
                    {item.mon_an.ten_mon_an}
                  </div>
                  <div className="text-xs text-gray-500 flex gap-2">
                    <span>
                      {Number(item.mon_an.gia).toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      })}
                    </span>
                    <span>Đã bán: {item.total_sold}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl p-8 shadow col-span-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-xl font-bold mb-1">Doanh thu</h2>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-orange-500 font-bold text-2xl">
                  {Number(totalYearRevenue).toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })}
                </span>
                <span className="text-xs text-gray-400">Thu nhập</span>
              </div>
            </div>
            <div className="flex justify-between items-end gap-4">
              <div className="flex items-center gap-2">
                <div className="relative w-40">
                  <select
                    className="appearance-none w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-lg font-semibold text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                    value={typeCategory}
                    onChange={(e) => setTypeCategory(Number(e.target.value))}
                  >
                    <option
                      key={0}
                      value={0}
                      onChange={(e: any) =>
                        setTypeCategory(Number(e.target.value))
                      }
                    >
                      Tất cả
                    </option>
                    {categories.map((item: any, index: number) => (
                      <option key={index} value={item.id_danh_muc ?? item.id}>
                        {item.ten_danh_muc}
                      </option>
                    ))}
                  </select>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-400 pointer-events-none">
                    <ChevronDown size={16} />
                  </span>
                </div>
              </div>
              <div className="relative w-32">
                <select
                  className="bg-orange-100 text-orange-500 px-4 py-2 rounded-full font-semibold outline-none"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                >
                  {allYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff9800" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#ff9800" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis
                domain={[
                  0,
                  Math.max(
                    monthlyRevenue.reduce(
                      (m, d) => Math.max(m, Number(d?.value || 0)),
                      0
                    ) * 1.2,
                    1
                  ),
                ]}
                tickFormatter={(v) => {
                  const value = Number(v);
                  if (value >= 1000000) {
                    return `${(value / 1000000).toFixed(
                      value % 1000000 === 0 ? 0 : 1
                    )}tr`;
                  }
                  if (value >= 1000) {
                    return `${(value / 1000).toFixed(
                      value % 1000 === 0 ? 0 : 1
                    )}k`;
                  }
                  return value;
                }}
              />
              <Tooltip
                formatter={(value) =>
                  Number(value).toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })
                }
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#ff9800"
                fill="url(#colorValue)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
