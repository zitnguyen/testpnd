<?php

namespace App\Http\Controllers;
use App\Models\ChiTietDonHang;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class ChiTietDonHangController extends Controller
{
    public function laythucdonthinhhanh(Request $request): JsonResponse
    {
        $id_cua_hang = $request->query('id_cua_hang');
        $date = $request->query('date', 'today');

        if (!$id_cua_hang) {
            return response()->json([
                'status' => false,
                'message' => 'Thiếu tham số id_cua_hang.'
            ], 400);
        }

        $ngay = match ($date) {
            'today' => Carbon::today(),
            'yesterday' => Carbon::yesterday(),
            default => Carbon::parse($date),
        };

        $topMenus = ChiTietDonHang::join('mon_an', 'chi_tiet_don_hang.id_mon_an', '=', 'mon_an.id_mon_an')
            ->join('don_hang', 'chi_tiet_don_hang.id_don_hang', '=', 'don_hang.id_don_hang')
            ->whereDate('don_hang.created_at', $ngay)
            ->where('don_hang.id_cua_hang', $id_cua_hang)
            ->select(
                'mon_an.ten_mon_an',
                'mon_an.gia',
                ChiTietDonHang::raw('SUM(chi_tiet_don_hang.so_luong) as so_luong_da_ban')
            )
            ->groupBy('mon_an.id_mon_an', 'mon_an.ten_mon_an', 'mon_an.gia')
            ->orderByDesc('so_luong_da_ban')
            ->limit(5)
            ->get();

        return response()->json([
            'message' => 'Successfully',
            'date' => $ngay->toDateString(),
            'id_cua_hang' => $id_cua_hang,
            'trending_menus' => $topMenus
        ]);
    }
}
