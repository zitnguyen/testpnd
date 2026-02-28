<?php

namespace App\Http\Controllers;

use App\Models\ChiTietDonHang;
use App\Models\DonHang;
use App\Models\MonAn;
use App\Models\User;
use Illuminate\Http\Request;

class ThongKeController extends Controller
{
    public function laytongthucdon(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalMenus' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $totalMenus = MonAn::where('id_cua_hang', (int)$id_cua_hang)->count();

            return response()->json([
                'success' => true,
                'totalMenus' => $totalMenus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số menu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongdoanhthu(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalRevenue' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalRevenue = DonHang::where('id_cua_hang', $id)
                ->where('trang_thai_thanh_toan', 'Đã thanh toán')
                ->sum('tong_tien');

            return response()->json([
                'success' => true,
                'totalRevenue' => $totalRevenue
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng doanh thu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongdonhang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalOrders' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalOrders = DonHang::where('id_cua_hang', $id)->count();

            return response()->json([
                'success' => true,
                'totalOrders' => $totalOrders
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số đơn hàng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongnhanvien(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalEmployees' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalEmployees = User::where('id_cua_hang', $id)->count();

            return response()->json([
                'success' => true,
                'totalEmployees' => $totalEmployees
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số nhân viên.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laythucdonthinhhanh(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'trendingMenus' => [],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $topMenus = ChiTietDonHang::selectRaw('id_mon_an, SUM(so_luong) as total_sold')
                ->with('monAn')
                ->whereHas('donHang', function ($query) use ($id) {
                    $query->where('id_cua_hang', $id)
                          ->where('trang_thai_thanh_toan', 'Đã thanh toán');
                })
                ->groupBy('id_mon_an')
                ->orderByDesc('total_sold')
                ->limit(6)
                ->get();

            return response()->json([
                'success' => true,
                'trendingMenus' => $topMenus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy danh sách món ăn trending.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laydsnamcodonhang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'years' => [],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $years = DonHang::where('id_cua_hang', $id)
                ->selectRaw('YEAR(created_at) as year')
                ->distinct()
                ->orderBy('year', 'desc')
                ->pluck('year');

            return response()->json([
                'success' => true,
                'years' => $years
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy danh sách năm.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laydoanhthutheothang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                $monthlyRevenue = [];
                for ($m = 1; $m <= 12; $m++) {
                    $monthlyRevenue[] = ['name' => $m, 'value' => 0];
                }
                return response()->json([
                    'success' => true,
                    'year' => date('Y'),
                    'monthlyRevenue' => $monthlyRevenue,
                    'totalYearRevenue' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id       = (int)$id_cua_hang;
            $year     = (int) ($request->input('year') ?? date('Y'));
            $category = (int) ($request->input('category') ?? 0);

            $base = DonHang::query()
                ->where('id_cua_hang', $id)
                ->where('trang_thai_thanh_toan', 'Đã thanh toán')
                ->whereYear('created_at', $year);

            if ($category !== 0) {
                $base->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $rows = $base->selectRaw('MONTH(created_at) as m, SUM(tong_tien) as total')
                ->groupBy('m')
                ->pluck('total', 'm');

            $monthlyRevenue   = [];
            $totalYearRevenue = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $val = (float) ($rows[$m] ?? 0);
                $monthlyRevenue[] = ['name' => $m, 'value' => $val];
                $totalYearRevenue += $val;
            }

            return response()->json([
                'success' => true,
                'year' => $year,
                'monthlyRevenue' => $monthlyRevenue,
                'totalYearRevenue' => $totalYearRevenue
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy doanh thu theo tháng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
