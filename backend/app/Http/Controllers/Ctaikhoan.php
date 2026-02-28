<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\QueryException;

class Ctaikhoan extends Controller
{
   
    public function hienthidangnhap()
    {
        return view('auth.dangnhap');
    }

    
 public function xulydangnhap(Request $request): JsonResponse
{
    try {
        $request->validate([
            'email' => 'required', // có thể là email hoặc sdt
            'password' => 'required',
        ]);

        $loginInput = $request->input('email');
        $password = $request->input('password');

        // Debug log
        Log::info('Login attempt', [
            'login_input' => $loginInput,
            'password_length' => strlen($password)
        ]);

        // Tìm user theo email hoặc số điện thoại (load cả relationship vai_tro)
        $user = User::with('vaiTro')
                    ->where(function($query) use ($loginInput) {
                        $query->where('email', $loginInput)
                              ->orWhere('sdt', $loginInput);
                    })
                    ->first();

        if (!$user) {
            Log::warning('User not found', ['login_input' => $loginInput]);
            return response()->json(['message' => 'Sai tài khoản hoặc mật khẩu'], 401);
        }

        Log::info('User found', [
            'user_id' => $user->id_tai_khoan,
            'email' => $user->email,
            'password_start' => substr($user->mat_khau, 0, 7)
        ]);

        // Kiểm tra password hash có phải bcrypt không
        $storedPassword = $user->mat_khau;
        
        // Kiểm tra format bcrypt - Laravel hỗ trợ $2y$ và $2a$ (KHÔNG hỗ trợ $2b$)
        // Nếu có $2b$, convert sang $2y$ để Laravel có thể verify
        if (str_starts_with($storedPassword, '$2b$')) {
            // Convert $2b$ sang $2y$ để Laravel có thể check
            $storedPassword = str_replace('$2b$', '$2y$', $storedPassword);
            Log::info('Converted $2b$ to $2y$ for password verification', [
                'user_id' => $user->id_tai_khoan,
                'email' => $user->email
            ]);
        }
        
        $isBcryptHash = preg_match('/^\$2[ay]\$\d{2}\$/', $storedPassword);
        
        $passwordValid = false;
        
        if ($isBcryptHash) {
            // Mật khẩu là bcrypt hash ($2y$ hoặc $2a$), dùng Hash::check()
            try {
                $passwordValid = \Hash::check($password, $storedPassword);
                Log::info('Password check result', [
                    'user_id' => $user->id_tai_khoan,
                    'email' => $user->email,
                    'valid' => $passwordValid ? 'true' : 'false'
                ]);
            } catch (\Exception $e) {
                Log::error('Hash::check() failed', [
                    'user_id' => $user->id_tai_khoan,
                    'email' => $user->email,
                    'error' => $e->getMessage(),
                    'password_start' => substr($storedPassword, 0, 7)
                ]);
                return response()->json(['message' => 'Lỗi xác thực mật khẩu'], 500);
            }
        } else {
            // Mật khẩu không phải bcrypt hash (có thể là plain text hoặc hash cũ)
            Log::warning('Password not using bcrypt format', [
                'user_id' => $user->id_tai_khoan,
                'email' => $user->email,
                'password_format' => substr($storedPassword, 0, 20) . '...'
            ]);
            
            // Reject và yêu cầu reset password
            return response()->json([
                'message' => 'Tài khoản này cần được đặt lại mật khẩu. Vui lòng liên hệ quản trị viên.'
            ], 422);
        }

        if ($passwordValid) {
            \Auth::login($user);
            \Log::info('=== LOGIN DEBUG ===', [
                'user_id' => $user->id_tai_khoan,
                'session_id' => \Session::getId(),
                'auth_after_login' => \Auth::check(),
                'user_email' => $user->email,
            ]);

            return response()->json([
                'message' => 'Đăng nhập thành công',
                'user' => [
                    'id_tai_khoan' => $user->id_tai_khoan,
                    'ho_ten' => $user->ho_ten,
                    'sdt' => $user->sdt,
                    'email' => $user->email,
                    'id_cua_hang' => $user->id_cua_hang,
                    'id_vai_tro' => $user->id_vai_tro,
                    'ten_vai_tro' => $user->vaiTro->ten_vai_tro ?? null,
                ],
            ])->cookie('user_session', $user->id_tai_khoan, 60 * 24 * 7);
        }

        return response()->json(['message' => 'Sai tài khoản hoặc mật khẩu'], 401);
    } catch (\Illuminate\Validation\ValidationException $ve) {
        $errors = $ve->errors();
        $firstMessage = collect($errors)->flatten()->first() ?? 'Dữ liệu không hợp lệ';
        return response()->json(['message' => $firstMessage], 422);
    } catch (\Illuminate\Database\QueryException $e) {
        Log::error('Database error during login: ' . $e->getMessage());
        return response()->json(['message' => 'Lỗi kết nối database. Vui lòng kiểm tra cấu hình database.'], 500);
    } catch (\Exception $e) {
        Log::error('Login error: ' . $e->getMessage(), ['stack' => $e->getTraceAsString()]);
        return response()->json(['message' => 'Lỗi khi đăng nhập: ' . $e->getMessage()], 500);
    }
}


   
    public function kiemtradangnhap(Request $request): JsonResponse
    {
        try {
            Log::info('=== CHECK AUTH DEBUG ===', [
                'session_id' => Session::getId(),
                'auth_check' => Auth::check(),
                'headers' => $request->headers->all(),
                'cookies' => $request->cookies->all(),
            ]);

            if (Auth::check()) {
                $user = Auth::user()->load('vaiTro');
                Log::info('User found via session', ['email' => $user->email]);

                return response()->json([
                    'isLoggedIn' => true,
                    'user' => [
                        'id_tai_khoan' => $user->id_tai_khoan,
                        'ho_ten' => $user->ho_ten,
                        'sdt' => $user->sdt,
                        'email' => $user->email,
                        'id_cua_hang' => $user->id_cua_hang,
                        'id_vai_tro' => $user->id_vai_tro,
                        'ten_vai_tro' => $user->vaiTro->ten_vai_tro ?? null,
                    ],
                ])->cookie('user_session', $user->id_tai_khoan, 60 * 24 * 7);
            }

            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                Log::info('Found user_session cookie', ['cookie' => $userSessionCookie]);

                $user = User::with('vaiTro')->find($userSessionCookie);
                if ($user) {
                    Log::info('User found via cookie', ['email' => $user->email]);
                    Auth::login($user);

                    return response()->json([
                        'isLoggedIn' => true,
                        'user' => [
                            'id_tai_khoan' => $user->id_tai_khoan,
                            'ho_ten' => $user->ho_ten,
                            'sdt' => $user->sdt,
                            'email' => $user->email,
                            'id_cua_hang' => $user->id_cua_hang,
                            'id_vai_tro' => $user->id_vai_tro,
                            'ten_vai_tro' => $user->vaiTro->ten_vai_tro ?? null,
                        ],
                    ])->cookie('user_session', $user->id_tai_khoan, 60 * 24 * 7);
                }
            }

            Log::info('User not authenticated');
            return response()->json(['isLoggedIn' => false], 401);
        } catch (\Exception $e) {
            Log::error('Check auth error: ' . $e->getMessage(), ['stack' => $e->getTraceAsString()]);
            return response()->json(['isLoggedIn' => false], 500);
        }
    }

   
    public function doimatkhau(Request $request): JsonResponse
    {
        try {
            if (!Auth::check()) {
                return response()->json(['message' => 'Chưa đăng nhập'], 401);
            }

            $validated = $request->validate([
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6|confirmed',
            ], [
                'current_password.required' => 'Vui lòng nhập mật khẩu hiện tại',
                'new_password.required' => 'Vui lòng nhập mật khẩu mới',
                'new_password.min' => 'Mật khẩu mới phải có ít nhất 6 ký tự',
                'new_password.confirmed' => 'Xác nhận mật khẩu không trùng khớp',
            ]);

            $user = Auth::user();

            if (!Hash::check($validated['current_password'], $user->mat_khau)) {
                return response()->json(['message' => 'Mật khẩu hiện tại không đúng'], 422);
            }

            $user->mat_khau = Hash::make($validated['new_password']);
            $user->save();

            return response()->json(['message' => 'Đổi mật khẩu thành công'], 200);
        } catch (\Illuminate\Validation\ValidationException $ve) {
            $errors = $ve->errors();
            $firstMessage = collect($errors)->flatten()->first() ?? 'Dữ liệu không hợp lệ';
            return response()->json(['message' => $firstMessage], 422);
        } catch (\Exception $e) {
            Log::error('Change password error: ' . $e->getMessage(), ['stack' => $e->getTraceAsString()]);
            return response()->json(['message' => 'Lỗi khi đổi mật khẩu'], 500);
        }
    }

    
    public function dangxuat(): JsonResponse
    {
        try {
            Log::info('=== LOGOUT DEBUG ===', [
                'session_id' => Session::getId(),
                'auth_before' => Auth::check(),
                'user_before' => Auth::user() ? Auth::user()->email : null,
            ]);

            Auth::logout();

            Log::info('Logout successful', ['auth_after' => Auth::check()]);

            return response()->json(['message' => 'Đăng xuất thành công'], 200)
                ->cookie('user_session', '', -1);
        } catch (\Exception $e) {
            Log::error('Logout error: ' . $e->getMessage(), ['stack' => $e->getTraceAsString()]);
            return response()->json(['message' => 'Lỗi khi đăng xuất: ' . $e->getMessage()], 500);
        }
    }

    public function dangxuatdongian(Request $request): JsonResponse
    {
        try {
            Auth::logout();
            Session::flush();

            return response()->json(['message' => 'Đăng xuất thành công'], 200)
                ->cookie('user_session', '', -1);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Đăng xuất thành công'], 200)
                ->cookie('user_session', '', -1);
        }
    }
}
