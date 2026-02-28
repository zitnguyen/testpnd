<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Log;

class SessionAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
public function handle(Request $request, Closure $next): Response
{
    try {
        // Log phục vụ debug
        Log::info('=== SESSION AUTH MIDDLEWARE ===', [
            'session_id' => Session::getId(),
            'auth_check' => Auth::check(),
            'cookies' => $request->cookies->all(),
        ]);

        if (!Auth::check()) {
            // ✅ Đọc cookie mà bạn set khi login
            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                $user = \App\Models\User::find($userSessionCookie);
                if ($user) {
                    // ✅ Khôi phục đăng nhập cho request này
                    Auth::login($user);
                    Log::info('SessionAuth: restored from cookie for user '.$user->email);
                }
            }

            // Nếu vẫn chưa có phiên thì từ chối
            if (!Auth::check()) {
                return response()->json(['message' => 'Chưa đăng nhập'], 401);
            }
        }

        return $next($request);
    } catch (\Exception $e) {
        Log::error('SessionAuth error: '.$e->getMessage(), ['stack' => $e->getTraceAsString()]);
        return response()->json(['message' => 'Lỗi xác thực'], 500);
    }
}
}
