<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Log;

class KiemTraPhanQuyen
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, $vaitro): Response
    {
        // Debug: Log session info
        Log::info('=== KIEM TRA PHAN QUYEN MIDDLEWARE ===');
        Log::info('Session ID: ' . Session::getId());
        Log::info('Auth check: ' . (Auth::check() ? 'true' : 'false'));
        Log::info('Cookies: ' . json_encode($request->cookies->all()));

        // Kiểm tra đăng nhập bằng session
        if (!Auth::check()) {
            // Thử kiểm tra cookie nếu session không có
            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                Log::info('Found user_session cookie: ' . $userSessionCookie);
                // Có thể thêm logic để validate cookie và restore session ở đây
            }
            
            return response()->json(['message' => 'Chưa đăng nhập'], 401);
        }

        $user = Auth::user();
        $vaiTroChoPhep = explode(',', $vaitro);

        if (!in_array($user->id_vai_tro, $vaiTroChoPhep)) {
            return response()->json(['message' => 'Bạn không có quyền truy cập'], 403);
        }

        return $next($request);
    }
}
