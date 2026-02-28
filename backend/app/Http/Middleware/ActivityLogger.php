<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\NhatKyHoatDongController;
use Illuminate\Support\Facades\Log;

class ActivityLogger
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        $method = strtoupper($request->method());
        $path = $request->path(); // vd: api/staff/1/update-status

        // Bỏ qua log chính endpoint nhật ký để tránh nhiễu & vòng lặp
        if (str_contains($path, 'activityLog')) {
            return $next($request);
        }

        // Capture user before (phục vụ logout)
        $userBefore = Auth::user();

        // Run request first (để đăng nhập xong mới có user)
        $response = $next($request);

        try {
            $userAfter = Auth::user();
            $status = $response->status();
            if ($status < 200 || $status >= 400) {
                return $response; // không log lỗi ở đây (có thể thêm sau)
            }

            // Chọn user: ưu tiên userAfter, fallback userBefore
            $actor = $userAfter ?: $userBefore;
            if (!$actor && !str_contains($path, 'postdangnhap')) {
                // GET public hoặc mutation không có user -> bỏ qua
                return $response;
            }

            // Mapping đặc biệt theo pattern
            $patterns = [
                ['postdangnhap', 'đăng nhập'],
                ['dangxuat', 'đăng xuất'],
                ['payment-status', 'thanh toán đơn hàng'],
                ['update-status', 'đổi trạng thái'],
                ['change-password', 'đổi mật khẩu'],
                ['cap-nhat-trang-thai', 'cập nhật trạng thái món'],
                ['/items', 'cập nhật món trong đơn'],
                ['/tao-nhan-vien-moi', 'thêm nhân viên'],
                ['/cap-nhat-nhan-vien', 'cập nhật nhân viên'],
                ['/xoa-nhan-vien', 'xóa nhân viên'],
            ];
            $action = null;
            foreach ($patterns as [$p, $label]) {
                if (str_contains($path, $p)) { $action = $label; break; }
            }
            if ($action === null) {
                $action = match($method) {
                    'POST' => 'thêm',
                    'PUT','PATCH' => 'cập nhật',
                    'DELETE' => 'xóa',
                    'GET' => 'xem',
                    default => strtolower($method)
                };
            }

            // Payload filtering
            $payload = $request->except(['password','mat_khau','current_password','new_password','token']);
            if (str_contains($path, 'postdangnhap')) {
                $payload = array_intersect_key($payload, array_flip(['email']));
            }
            $payloadJson = json_encode($payload, JSON_UNESCAPED_UNICODE);
            if (strlen($payloadJson) > 800) $payloadJson = substr($payloadJson,0,800).'...';

            $route = $request->route();
            $ids = [];
            if ($route) {
                foreach ($route->parameters() as $k => $v) { $ids[$k] = $v; }
            }
            $detailParts = ["Path: $path", 'Method: '.$method];
            if ($ids) $detailParts[] = 'Params: '.json_encode($ids, JSON_UNESCAPED_UNICODE);
            if ($payload) $detailParts[] = 'Data: '.$payloadJson;
            $detail = implode(' | ', $detailParts);
            // Giới hạn độ dài để tránh lỗi vượt quá varchar(255)
            if (mb_strlen($detail) > 250) {
                $detail = mb_substr($detail, 0, 247) . '...';
            }
            if (mb_strlen($action) > 190) { // an toàn nếu ai đó đặt route quá dài
                $action = mb_substr($action, 0, 187) . '...';
            }

            if ($actor) {
                NhatKyHoatDongController::ghiNhatKy($actor->id_tai_khoan, $action, $detail);
                Log::info('[ActivityLogger] Logged: user='.$actor->id_tai_khoan.' action='.$action.' path='.$path);
            } else {
                Log::info('[ActivityLogger] No actor resolved for path='.$path);
            }
        } catch (\Throwable $e) {
            Log::warning('[ActivityLogger] Log ghi thất bại: '.$e->getMessage());
        }

        return $response;
    }
}