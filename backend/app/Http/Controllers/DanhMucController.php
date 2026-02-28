<?php

namespace App\Http\Controllers;

use App\Models\DanhMuc;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class DanhMucController extends Controller
{
    /**
     * Kiểm tra tài khoản có vai trò doanh nghiệp không (4 hoặc 6)
     */
    private function isEnterpriseRole($user): bool
    {
        if (!$user) return false;
        return in_array((int)($user->id_vai_tro ?? 0), [4, 6], true);
    }
    /**
     * Helper method để lấy user từ session hoặc cookie
     */
    private function getCurrentUser(Request $request)
    {
        // Thử lấy từ Auth session trước
        $user = Auth::user();
        
        // Nếu không có, thử lấy từ cookie
        if (!$user) {
            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                $user = User::find($userSessionCookie);
                if ($user) {
                    Auth::login($user);
                }
            }
        }
        
        return $user;
    }

    public function laydanhsachdanhmuc(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            // Cho phép role DN (4/6) truyền id_doanh_nghiep qua query nếu user chưa được gán sẵn
            $filterEnterpriseId = $request->integer('id_doanh_nghiep');
            if (!$user->id_doanh_nghiep && !$filterEnterpriseId) {
                if (!$this->isEnterpriseRole($user)) {
                    return response()->json([
                        'trang_thai' => 'error',
                        'du_lieu' => [],
                        'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    ], 403);
                }
            }

            $limit = $request->input('limit');

            // Chỉ lấy danh mục của doanh nghiệp của user đang đăng nhập
            // Với role DN (4/6) chưa gán DN, cho phép lọc theo id_doanh_nghiep từ query
            $enterpriseId = $user->id_doanh_nghiep ?: $filterEnterpriseId;
            $query = DanhMuc::with('cuaHangs')
                           ->active()
                           ->when($enterpriseId, fn($q) => $q->where('id_doanh_nghiep', $enterpriseId));
            
            if (!empty($limit)) {
                $query->limit(min((int)$limit, 50));
            }

        $items = $query->get()->map(function ($item) {
            return [
                'id_danh_muc' => $item->id_danh_muc,
                'ten_danh_muc' => $item->ten_danh_muc,
                'mo_ta' => $item->mo_ta ?? 'Không có mô tả',
                // Trả cả field cũ và mới để FE nào cũng dùng được
                'ngay_tao' => $item->created_at,
                'ngay_cap_nhat' => $item->updated_at,
                'created_at' => $item->created_at,
                'updated_at' => $item->updated_at,
            ];
        });

            Log::info('Danh sách danh mục từ DB:', $items->toArray());

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $items,
                'thong_bao' => $items->isEmpty() ? 'Không có danh mục' : 'Danh sách danh mục được lấy thành công',
                'tong_so' => $items->count(),
            ], 200);
        } catch (\Exception $e) {
            Log::error('DanhMuc laydanhsachdanhmuc error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => [],
                'thong_bao' => 'Lỗi khi lấy danh sách danh mục',
            ], 500);
        }
    }

    public function taodanhmuc(Request $request)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            // Nếu chưa gán DN, cho phép role DN (4/6) gửi id_doanh_nghiep trong payload

            $validated = $request->validate([
                'ten_danh_muc' => 'required|string|max:255',
                'mo_ta' => 'nullable|string|max:255',
                'id_doanh_nghiep' => 'sometimes|integer',
            ]);

            // Tự động gán id_doanh_nghiep từ user; nếu user chưa có mà là role DN thì lấy từ payload
            $id_doanh_nghiep = $user->id_doanh_nghiep ?? ($this->isEnterpriseRole($user) ? ($validated['id_doanh_nghiep'] ?? null) : null);

            if (!$id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Thiếu id_doanh_nghiep khi tạo danh mục',
                ], 400);
            }
            
            // Kiểm tra authorization: chỉ cho phép tạo danh mục cho doanh nghiệp của chính user
            if ($user->id_doanh_nghiep && $id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Bạn không có quyền tạo danh mục cho doanh nghiệp khác',
                ], 403);
            }

            $payload = [
                'ten_danh_muc' => $validated['ten_danh_muc'],
                'mo_ta' => $validated['mo_ta'] ?? null,
                'id_doanh_nghiep' => $id_doanh_nghiep,
                'active' => 1,
            ];

            $danhMuc = DanhMuc::create($payload);

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $danhMuc,
                'thong_bao' => 'Tạo danh mục thành công',
            ], 201);
        } catch (\Exception $e) {
            Log::error('DanhMuc taodanhmuc error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => null,
                'thong_bao' => 'Lỗi khi tạo danh mục',
            ], 500);
        }
    }

    public function laydanhmuctheoid(Request $request, $id)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            // Nếu chưa gán DN trên user, vẫn cho role DN (4/6) cập nhật nếu thuộc DN hợp lệ

            $danhMuc = DanhMuc::find($id);
            
            if (!$danhMuc) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Không tìm thấy danh mục',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xem danh mục của doanh nghiệp của chính user
            if ($danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Bạn không có quyền truy cập danh mục của doanh nghiệp khác',
                ], 403);
            }

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $danhMuc,
            ]);
        } catch (\Exception $e) {
            Log::error('DanhMuc laydanhmuctheoid error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => null,
                'thong_bao' => 'Lỗi khi lấy danh mục',
            ], 500);
        }
    }

    public function capnhatdanhmuc(Request $request, $id)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $danhMuc = DanhMuc::find($id);
            
            if (!$danhMuc) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Không tìm thấy danh mục',
                ], 404);
            }

            // Authorization: nếu user có DN -> phải khớp; nếu chưa có DN nhưng là role DN (4/6) thì vẫn cho phép
            if ($user->id_doanh_nghiep && $danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Bạn không có quyền cập nhật danh mục của doanh nghiệp khác',
                ], 403);
            }

            $validated = $request->validate([
                'ten_danh_muc' => 'sometimes|string|max:255',
                'mo_ta' => 'nullable|string|max:255',
                'id_doanh_nghiep' => 'sometimes|integer',
            ]);

            // Nếu có id_doanh_nghiep trong request, kiểm tra lại authorization (khi user có DN cố định)
            if ($user->id_doanh_nghiep && isset($validated['id_doanh_nghiep']) && $validated['id_doanh_nghiep'] != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Bạn không có quyền chuyển danh mục sang doanh nghiệp khác',
                ], 403);
            }

            $danhMuc->update($validated);

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $danhMuc,
                'thong_bao' => 'Cập nhật danh mục thành công',
            ]);
        } catch (\Exception $e) {
            Log::error('DanhMuc capnhatdanhmuc error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => null,
                'thong_bao' => 'Lỗi khi cập nhật danh mục',
            ], 500);
        }
    }

    public function xoadanhmuc(Request $request, $id)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $danhMuc = DanhMuc::find($id);
            
            if (!$danhMuc) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Không tìm thấy danh mục',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xóa danh mục của doanh nghiệp của chính user
            if ($danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => null,
                    'thong_bao' => 'Bạn không có quyền xóa danh mục của doanh nghiệp khác',
                ], 403);
            }

            $danhMuc->active = 0;
            $danhMuc->save();

            return response()->json([
                'trang_thai' => 'success',
                'thong_bao' => 'Danh mục đã được ẩn',
                'du_lieu' => $danhMuc,
            ]);
        } catch (\Exception $e) {
            Log::error('DanhMuc xoadanhmuc error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => null,
                'thong_bao' => 'Lỗi khi xóa danh mục',
            ], 500);
        }
    }

    public function timkiemdanhmuc(Request $request)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $keyword = trim($request->input('q', ''));

            if (empty($keyword)) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Từ khóa tìm kiếm trống'
                ], 400);
            }

            // Chỉ tìm kiếm trong danh mục của doanh nghiệp của user đang đăng nhập
            $danhMucs = DanhMuc::active()
                ->where('id_doanh_nghiep', $user->id_doanh_nghiep)
                ->where(function ($query) use ($keyword) {
                    $query->where('ten_danh_muc', 'LIKE', "%{$keyword}%")
                          ->orWhere('mo_ta', 'LIKE', "%{$keyword}%");
                })
                ->orderByRaw("CASE WHEN ten_danh_muc LIKE ? THEN 1 ELSE 2 END", ["{$keyword}%"])
                ->orderBy('updated_at', 'desc')
                ->limit(20)
                ->get()
            ->map(function ($item) {
                return [
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_danh_muc' => $item->ten_danh_muc,
                    'mo_ta' => $item->mo_ta ?? 'Không có mô tả',
                    'ngay_tao' => $item->created_at,
                    'ngay_cap_nhat' => $item->updated_at,
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $danhMucs,
                'tong_so' => $danhMucs->count()
            ]);
        } catch (\Exception $e) {
            Log::error('DanhMuc timkiemdanhmuc error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'du_lieu' => [],
                'thong_bao' => 'Lỗi khi tìm kiếm danh mục',
            ], 500);
        }
    }
    public function laydanhmuctheodoanhnghiep($id_doanh_nghiep)
    {
        try {
            $danhMucs = DanhMuc::with('doanhNghiep:id_doanh_nghiep,ten_doanh_nghiep')
                ->where('id_doanh_nghiep', $id_doanh_nghiep)
                ->active()
                ->orderBy('ten_danh_muc')
                ->get()
                ->map(function ($item) {
                    return [
                        'id_danh_muc' => $item->id_danh_muc,
                        'ten_danh_muc' => $item->ten_danh_muc,
                        'mo_ta' => $item->mo_ta ?? 'Không có mô tả',
                        'id_doanh_nghiep' => $item->id_doanh_nghiep,
                        'ten_doanh_nghiep' => $item->doanhNghiep->ten_doanh_nghiep ?? null,
                        'created_at' => $item->created_at,
                        'updated_at' => $item->updated_at,
                    ];
                });

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $danhMucs,
                'thong_bao' => $danhMucs->isEmpty() 
                    ? 'Không có danh mục nào thuộc doanh nghiệp này' 
                    : 'Danh sách danh mục theo doanh nghiệp được lấy thành công',
                'tong_so' => $danhMucs->count(),
            ], 200);
        } catch (\Exception $e) {
            Log::error('DanhMuc laydanhmuctheodoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Lỗi khi lấy danh mục theo doanh nghiệp',
                'chi_tiet' => $e->getMessage(),
            ], 500);
        }
    }
}
