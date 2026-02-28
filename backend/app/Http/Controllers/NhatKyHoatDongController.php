<?php

namespace App\Http\Controllers;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\NhatKyHoatDong;
use App\Models\NhanVien;
use Illuminate\Support\Facades\Log;

class NhatKyHoatDongController extends Controller
{
   
    public function locnhatky(Request $rq): JsonResponse
    {
        $query = NhatKyHoatDong::query()->with(['taiKhoan']);

        if ($rq->filled('keyword')) {
            $keyword = $rq->input('keyword');
            $query->where(function ($q) use ($keyword) {
                $q->where('chi_tiet', 'like', "%$keyword%")
                  ->orWhere('hanh_dong', 'like', "%$keyword%")
                  ->orWhereHas('taiKhoan', function ($sub) use ($keyword) {
                      $sub->where('ho_ten', 'like', "%$keyword%")
                           ->orWhere('email', 'like', "%$keyword%")
                           ->orWhere('id_tai_khoan', $keyword);
                  });
                if (is_numeric($keyword)) {
                    $q->orWhere('id_tai_khoan', $keyword)
                      ->orWhere('id_nhat_ky', $keyword);
                }
                if (\DateTime::createFromFormat('Y-m-d', $keyword) 
                    && \DateTime::createFromFormat('Y-m-d', $keyword)->format('Y-m-d') === $keyword) {
                    $q->orWhereDate('ngay_tao', $keyword);
                }
            });
        }

        if ($rq->filled('id_log')) {
            $query->where('id_nhat_ky', $rq->input('id_log'));
        }
        if ($rq->filled('user_id')) {
            $query->where('id_tai_khoan', $rq->input('user_id'));
        }
        if ($rq->filled('user_name')) {
            $name = trim($rq->input('user_name'));
            $query->whereHas('taiKhoan', function ($q) use ($name) {
                $q->where('ho_ten', 'like', "%$name%");
            });
        }
        if ($rq->filled('email')) {
            $email = trim($rq->input('email'));
            $query->whereHas('taiKhoan', function ($q) use ($email) {
                $q->where('email', 'like', "%$email%");
            });
        }

        if ($rq->filled('start_date')) {
            $query->whereDate('created_at', '>=', $rq->input('start_date'));
        }
        if ($rq->filled('end_date')) {
            $query->whereDate('created_at', '<=', $rq->input('end_date'));
        }

        if ($rq->filled('action_type') && $rq->input('action_type') !== 'all') {
            $type = strtolower($rq->input('action_type'));
            $query->whereRaw('LOWER(hanh_dong) LIKE ?', ["%$type%"]);
        }

        $nhatKyHoatDongs = $query->orderByDesc('id_nhat_ky')->get();

        return response()->json($nhatKyHoatDongs);
    }

    public function laytatcanhatky(): JsonResponse
    {
        try {
            $dsNhatKy = NhatKyHoatDong::with('taiKhoan')
                ->orderByDesc('id_nhat_ky')
                ->get();
            return response()->json($dsNhatKy);
        } catch (\Throwable $e) {
            Log::error('[ActivityLog][getAll] '.$e->getMessage());
            return response()->json(['message' => 'Lỗi lấy nhật ký'], 500);
        }
    }

    public static function ghinhatky($id_tai_khoan, $hanh_dong, $chi_tiet)
    {
        return NhatKyHoatDong::create([
            'id_tai_khoan' => $id_tai_khoan,
            'hanh_dong' => $hanh_dong,
            'chi_tiet' => $chi_tiet,
            'ngay_tao' => date('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now()
        ]);
    }

}