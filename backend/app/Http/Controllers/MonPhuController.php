<?php

namespace App\Http\Controllers;

use App\Models\MonPhu;
use App\Models\User;
use App\Models\DoanhNghiep;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Auth;

class MonPhuController extends Controller
{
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

    /**
     * Lấy danh sách món phụ
     */
    public function laydanhsachmonphu(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            $perPage = (int) $request->get('perPage', 10);
            $keyword = trim($request->get('search', ''));
            $active = $request->get('active');

            // Chỉ lấy món phụ của doanh nghiệp của user đang đăng nhập
            // Filter qua relationship many-to-many: MonPhu -> MonAn -> DanhMuc -> DoanhNghiep
            // Hoặc qua belongsTo nếu có id_mon_an trực tiếp
            $query = MonPhu::query();
            
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                // Filter trực tiếp nếu có cột id_doanh_nghiep
                $query->where('id_doanh_nghiep', $user->id_doanh_nghiep)
                      ->with(['doanhNghiep']);
            } elseif (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                // Nếu có cột id_mon_an, filter qua whereIn với subquery để pagination hoạt động đúng
                // Đồng thời BAO GỒM các bản ghi id_mon_an IS NULL (món phụ chung/độc lập)
                $monPhuIds = DB::table('mon_phu')
                    ->join('mon_an', 'mon_phu.id_mon_an', '=', 'mon_an.id_mon_an')
                    ->join('danh_muc', 'mon_an.id_danh_muc', '=', 'danh_muc.id_danh_muc')
                    ->where('danh_muc.id_doanh_nghiep', $user->id_doanh_nghiep)
                    ->select('mon_phu.id_mon_phu')
                    ->distinct()
                    ->pluck('id_mon_phu')
                    ->toArray();

                $query->where(function($q) use ($monPhuIds) {
                    if (!empty($monPhuIds)) {
                        $q->whereIn('id_mon_phu', $monPhuIds);
                    }
                    // Bao gồm cả món phụ chưa gắn món ăn
                    $q->orWhereNull('id_mon_an');
                });
            } else {
                // Filter qua relationship many-to-many: MonPhu -> MonAn -> DanhMuc -> DoanhNghiep
                $query->whereHas('monAns.danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                });
            }

            // Tìm kiếm theo tên tùy chọn
            if ($keyword !== '') {
                $query->where('ten_tuy_chon', 'like', '%' . $keyword . '%');
            }

            // Lọc theo trạng thái active
            if ($active !== null) {
                $query->where('active', $active);
            }

            $paginator = $query->orderByDesc('id_mon_phu')->paginate($perPage);

            $items = $paginator->getCollection()->map(function ($item) {
                return [
                    'id_mon_phu' => $item->id_mon_phu,
                    'ten_tuy_chon' => $item->ten_tuy_chon,
                    'gia_tuy_chon' => $item->gia_tuy_chon,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'active' => $item->active,
                    'is_mien_phi' => $item->isMienPhi(),
                    'is_tinh_phi' => $item->isTinhPhi(),
                    'doanh_nghiep' => [
                        'id_doanh_nghiep' => optional($item->doanhNghiep)->id_doanh_nghiep,
                        'ten_doanh_nghiep' => optional($item->doanhNghiep)->ten_doanh_nghiep,
                    ],
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món phụ',
                'data' => [
                    'current_page' => $paginator->currentPage(),
                    'data' => $items,
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu laydanhsachmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Tạo món phụ mới
     */
    public function taomonphu(Request $request): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $rules = [
            'ten_tuy_chon' => 'required|string|max:255',
            'gia_tuy_chon' => 'required|integer|min:0',
            'active' => 'boolean',
        ];
        // Nếu schema có cột id_mon_an thì CHO PHÉP (không bắt buộc) chọn món ăn gắn kèm
        if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
            $rules['id_mon_an'] = 'nullable|exists:mon_an,id_mon_an';
        }
        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        // Kiểm tra nếu có id_doanh_nghiep trong request, phải là của user
        if ($request->has('id_doanh_nghiep') && $request->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền tạo món phụ cho doanh nghiệp khác'
            ], 403);
        }

        try {
            $payload = [
                'ten_tuy_chon' => $request->ten_tuy_chon,
                'gia_tuy_chon' => $request->gia_tuy_chon,
                'active' => $request->active ?? true,
            ];
            
            // Chỉ thêm id_doanh_nghiep nếu cột tồn tại
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $payload['id_doanh_nghiep'] = $user->id_doanh_nghiep;
            }
            // Nếu có cột id_mon_an: kiểm tra món ăn thuộc DN của user rồi gán vào payload
            if (Schema::hasColumn('mon_phu', 'id_mon_an') && $request->filled('id_mon_an')) {
                $monAn = \App\Models\MonAn::find($request->id_mon_an);
                if (!$monAn) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Món ăn không tồn tại'
                    ], 404);
                }
                if ($monAn->danhMuc && $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền thêm món kèm cho món ăn của doanh nghiệp khác'
                    ], 403);
                }
                $payload['id_mon_an'] = (int) $request->id_mon_an;
            }
            $monPhu = MonPhu::create($payload);

            $monPhu->load('doanhNghiep');

            return response()->json([
                'error' => false,
                'message' => 'Tạo món phụ thành công',
                'data' => [
                    'id_mon_phu' => $monPhu->id_mon_phu,
                    'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                    'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                    'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                    'active' => $monPhu->active,
                    'doanh_nghiep' => [
                        'id_doanh_nghiep' => optional($monPhu->doanhNghiep)->id_doanh_nghiep,
                        'ten_doanh_nghiep' => optional($monPhu->doanhNghiep)->ten_doanh_nghiep,
                    ],
                    'created_at' => $monPhu->created_at,
                    'updated_at' => $monPhu->updated_at,
                ],
            ], 201);
        } catch (\Exception $e) {
            Log::error('MonPhu taomonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy chi tiết món phụ theo ID
     */
    public function laychitietmonphu(Request $request, $id_mon_phu): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $monPhu = MonPhu::with(['doanhNghiep', 'monAns'])->find($id_mon_phu);
            
            if (!$monPhu) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy món phụ',
                ], 404);
            }

            // Kiểm tra authorization: món phụ phải thuộc doanh nghiệp của user
            // Nếu có cột id_doanh_nghiep, kiểm tra trực tiếp
            // Nếu không, kiểm tra qua MonAn -> DanhMuc
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                if ($monPhu->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền truy cập món phụ của doanh nghiệp khác'
                    ], 403);
                }
            } else {
                // Kiểm tra qua relationship: món phụ phải gắn với ít nhất một món ăn thuộc danh mục của doanh nghiệp
                $hasAccess = $monPhu->monAns()->whereHas('danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                })->exists();
                
                if (!$hasAccess) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền truy cập món phụ của doanh nghiệp khác'
                    ], 403);
                }
            }

            // Chuẩn hoá danh sách món đang áp dụng (ưu tiên pivot; fallback legacy id_mon_an)
            $monAnsData = collect();
            if ($monPhu->relationLoaded('monAns') && $monPhu->monAns) {
                $monAnsData = $monPhu->monAns->map(function($m){
                    return [
                        'id_mon_an' => $m->id_mon_an,
                        'ten_mon_an' => $m->ten_mon_an,
                        'id_danh_muc' => $m->id_danh_muc,
                    ];
                });
            }
            if ($monAnsData->isEmpty() && \Schema::hasColumn('mon_phu', 'id_mon_an') && $monPhu->id_mon_an) {
                $m = \App\Models\MonAn::find($monPhu->id_mon_an);
                if ($m) {
                    $monAnsData = collect([[
                        'id_mon_an' => $m->id_mon_an,
                        'ten_mon_an' => $m->ten_mon_an,
                        'id_danh_muc' => $m->id_danh_muc,
                    ]]);
                }
            }

            return response()->json([
                'error' => false,
                'message' => 'Chi tiết món phụ',
                'data' => [
                    'id_mon_phu' => $monPhu->id_mon_phu,
                    'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                    'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                    'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                    'active' => $monPhu->active,
                    'is_mien_phi' => $monPhu->isMienPhi(),
                    'is_tinh_phi' => $monPhu->isTinhPhi(),
                    'doanh_nghiep' => [
                        'id_doanh_nghiep' => optional($monPhu->doanhNghiep)->id_doanh_nghiep,
                        'ten_doanh_nghiep' => optional($monPhu->doanhNghiep)->ten_doanh_nghiep,
                    ],
                    'so_mon_an_su_dung' => $monAnsData->count(),
                    'mon_ans' => $monAnsData,
                    'created_at' => $monPhu->created_at,
                    'updated_at' => $monPhu->updated_at,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu laychitietmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cập nhật món phụ
     */
    public function capnhatmonphu(Request $request, $id_mon_phu): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $rules = [
            'ten_tuy_chon' => 'required|string|max:255',
            'gia_tuy_chon' => 'required|integer|min:0',
            'active' => 'boolean',
        ];
        $validator = Validator::make($request->all(), $rules);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $monPhu = MonPhu::find($id_mon_phu);
            
            if (!$monPhu) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy món phụ',
                ], 404);
            }

            // Kiểm tra authorization: món phụ phải thuộc doanh nghiệp của user
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                if ($monPhu->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền cập nhật món phụ của doanh nghiệp khác'
                    ], 403);
                }
                
                // Nếu có thay đổi id_doanh_nghiep, kiểm tra lại authorization
                if ($request->has('id_doanh_nghiep') && $request->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền chuyển món phụ sang doanh nghiệp khác'
                    ], 403);
                }
            } else {
                // Kiểm tra qua relationship
                $hasAccess = $monPhu->monAns()->whereHas('danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                })->exists();
                
                if (!$hasAccess) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền cập nhật món phụ của doanh nghiệp khác'
                    ], 403);
                }
            }

            $update = [
                'ten_tuy_chon' => $request->ten_tuy_chon,
                'gia_tuy_chon' => $request->gia_tuy_chon,
                'active' => $request->active ?? $monPhu->active,
            ];
            $monPhu->update($update);

            $monPhu->load('doanhNghiep');

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật món phụ thành công',
                'data' => [
                    'id_mon_phu' => $monPhu->id_mon_phu,
                    'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                    'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                    'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                    'active' => $monPhu->active,
                    'doanh_nghiep' => [
                        'id_doanh_nghiep' => optional($monPhu->doanhNghiep)->id_doanh_nghiep,
                        'ten_doanh_nghiep' => optional($monPhu->doanhNghiep)->ten_doanh_nghiep,
                    ],
                    'created_at' => $monPhu->created_at,
                    'updated_at' => $monPhu->updated_at,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu capnhatmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Xóa món phụ và đồng thời gỡ khỏi tất cả món ăn đang sử dụng
     * - Mặc định: soft delete (active = false)
     * - Tùy chọn: thêm tham số force=1 để xóa hẳn bản ghi
     */
    public function xoamonphu(Request $request, $id_mon_phu): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $monPhu = MonPhu::with('monAns')->find($id_mon_phu);
            
            if (!$monPhu) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy món phụ',
                ], 404);
            }

            // Kiểm tra authorization: món phụ phải thuộc doanh nghiệp của user
            // Ưu tiên kiểm tra trực tiếp qua cột id_doanh_nghiep (nếu có và khác null)
            // Nếu không có hoặc null, fallback kiểm tra qua quan hệ MonAn -> DanhMuc -> DoanhNghiep
            $hasAccess = false;
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep') && !is_null($monPhu->id_doanh_nghiep)) {
                $hasAccess = ((int) $monPhu->id_doanh_nghiep === (int) $user->id_doanh_nghiep);
            } else {
                // Kiểm tra qua bảng pivot (monan_monphu)
                $hasAccess = $monPhu->monAns()->whereHas('danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                })->exists();
                // Fallback legacy: nếu có cột id_mon_an trực tiếp
                if (!$hasAccess && Schema::hasColumn('mon_phu', 'id_mon_an') && $monPhu->id_mon_an) {
                    $m = \App\Models\MonAn::find($monPhu->id_mon_an);
                    if ($m && $m->danhMuc && (int) $m->danhMuc->id_doanh_nghiep === (int) $user->id_doanh_nghiep) {
                        $hasAccess = true;
                    }
                }
            }

            if (!$hasAccess) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền xóa món phụ của doanh nghiệp khác'
                ], 403);
            }

            // Đếm số món ăn đang gắn món phụ này
            $soMonAnSuDung = $monPhu->monAns->count();

            $force = request()->boolean('force', false);

            DB::transaction(function () use ($monPhu, $force) {
                // Gỡ khỏi bảng pivot nếu tồn tại
                try {
                    $monPhu->monAns()->detach();
                } catch (\Throwable $t) {
                    // Nếu vì lý do nào đó detach lỗi (khác schema), bỏ qua để vẫn tiến hành soft delete
                    Log::warning('Detach monan_monphu khi xóa món phụ lỗi: ' . $t->getMessage());
                }

                // Nếu schema cũ còn cột id_mon_an, set về null để tránh ràng buộc
                if (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $monPhu->id_mon_an = null;
                }

                if ($force) {
                    // Xóa hẳn bản ghi
                    $monPhu->delete();
                } else {
                    // Soft delete (ẩn khỏi hệ thống)
                    $monPhu->active = false;
                    $monPhu->save();
                }
            });

            return response()->json([
                'error' => false,
                'message' => ($force ? 'Đã xóa vĩnh viễn' : 'Đã xóa') . ' món phụ và gỡ khỏi ' . $soMonAnSuDung . ' món ăn',
                'data' => [
                    'id_mon_phu' => $monPhu->id_mon_phu,
                    'so_mon_an_da_go' => $soMonAnSuDung,
                    'active' => $monPhu->active ?? false,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu xoamonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Khôi phục món phụ (set active = true)
     */
    public function khoiphucmonphu(Request $request, $id_mon_phu): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $monPhu = MonPhu::find($id_mon_phu);
            
            if (!$monPhu) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy món phụ',
                ], 404);
            }

            // Kiểm tra authorization: món phụ phải thuộc doanh nghiệp của user
            if ($monPhu->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền khôi phục món phụ của doanh nghiệp khác'
                ], 403);
            }

            $monPhu->active = true;
            $monPhu->save();

            return response()->json([
                'error' => false,
                'message' => 'Khôi phục món phụ thành công',
                'data' => $monPhu,
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu khoiphucmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi khôi phục món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Tìm kiếm món phụ
     */
    public function timkiemmonphu(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'du_lieu' => [],
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $q = trim($request->input('q', ''));
            $perPage = min((int) $request->input('limit', 10), 50);

            // Chỉ tìm kiếm trong món phụ của doanh nghiệp của user đang đăng nhập
            $query = MonPhu::query();
            
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $query->where('id_doanh_nghiep', $user->id_doanh_nghiep)
                      ->with(['doanhNghiep']);
            } elseif (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                // Filter qua whereIn với subquery
                $monPhuIds = DB::table('mon_phu')
                    ->join('mon_an', 'mon_phu.id_mon_an', '=', 'mon_an.id_mon_an')
                    ->join('danh_muc', 'mon_an.id_danh_muc', '=', 'danh_muc.id_danh_muc')
                    ->where('danh_muc.id_doanh_nghiep', $user->id_doanh_nghiep)
                    ->select('mon_phu.id_mon_phu')
                    ->distinct()
                    ->pluck('id_mon_phu')
                    ->toArray();
                
                if (empty($monPhuIds)) {
                    $query->whereRaw('1 = 0');
                } else {
                    $query->whereIn('id_mon_phu', $monPhuIds);
                }
            } else {
                $query->whereHas('monAns.danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                });
            }

            if ($q !== '') {
                $query->where('ten_tuy_chon', 'like', '%' . $q . '%');
            }

            $paginator = $query->orderByDesc('id_mon_phu')->paginate($perPage);

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $paginator,
                'thong_bao' => 'Tìm kiếm món phụ thành công',
                'tong_so' => $paginator->total(),
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu timkiemmonphu error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Lỗi khi tìm kiếm món phụ',
                'chi_tiet' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy danh sách món phụ theo doanh nghiệp
     */
    public function laymonphutheodoanhnghiep(Request $request, $id_doanh_nghiep): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'data' => [],
                    'thong_bao' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'data' => [],
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            // Kiểm tra authorization: chỉ cho phép lấy món phụ của doanh nghiệp của chính user
            if ($id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'data' => [],
                    'thong_bao' => 'Bạn không có quyền truy cập món phụ của doanh nghiệp khác'
                ], 403);
            }

            $perPage = min((int) $request->input('limit', 10), 50);
            $active = $request->input('active', 1);

            $query = MonPhu::query();
            
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $query->where('id_doanh_nghiep', $id_doanh_nghiep)
                      ->with(['doanhNghiep']);
            } elseif (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                $monPhuIds = DB::table('mon_phu')
                    ->join('mon_an', 'mon_phu.id_mon_an', '=', 'mon_an.id_mon_an')
                    ->join('danh_muc', 'mon_an.id_danh_muc', '=', 'danh_muc.id_danh_muc')
                    ->where('danh_muc.id_doanh_nghiep', $id_doanh_nghiep)
                    ->select('mon_phu.id_mon_phu')
                    ->distinct()
                    ->pluck('id_mon_phu')
                    ->toArray();
                
                if (empty($monPhuIds)) {
                    $query->whereRaw('1 = 0');
                } else {
                    $query->whereIn('id_mon_phu', $monPhuIds);
                }
            } else {
                $query->whereHas('monAns.danhMuc', function($q) use ($id_doanh_nghiep) {
                    $q->where('id_doanh_nghiep', $id_doanh_nghiep);
                });
            }

            if ($active !== null) {
                $query->where('active', $active);
            }

            $paginator = $query->orderByDesc('id_mon_phu')->paginate($perPage);

            $items = $paginator->getCollection()->map(function ($item) {
                return [
                    'id_mon_phu' => $item->id_mon_phu,
                    'ten_tuy_chon' => $item->ten_tuy_chon,
                    'gia_tuy_chon' => $item->gia_tuy_chon,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'active' => $item->active,
                    'is_mien_phi' => $item->isMienPhi(),
                    'is_tinh_phi' => $item->isTinhPhi(),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'trang_thai' => 'success',
                'data' => [
                    'current_page' => $paginator->currentPage(),
                    'data' => $items,
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                ],
                'thong_bao' => 'Lấy danh sách món phụ theo doanh nghiệp thành công',
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu laymonphutheodoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Lỗi khi lấy danh sách món phụ theo doanh nghiệp',
                'chi_tiet' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cập nhật trạng thái active của món phụ
     */
    public function capnhattrangthaimonphu(Request $request, $id_mon_phu): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'active' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $monPhu = MonPhu::find($id_mon_phu);
            
            if (!$monPhu) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy món phụ',
                ], 404);
            }

            // Kiểm tra authorization: món phụ phải thuộc doanh nghiệp của user
            if ($monPhu->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền cập nhật trạng thái món phụ của doanh nghiệp khác'
                ], 403);
            }

            $monPhu->active = $request->active;
            $monPhu->save();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật trạng thái món phụ thành công',
                'data' => $monPhu,
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu capnhattrangthaimonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật trạng thái món phụ',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy danh sách món phụ miễn phí
     */
    public function laymonphumienPhi(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            $perPage = min((int) $request->input('limit', 10), 50);

            // Chỉ lấy món phụ miễn phí của doanh nghiệp của user đang đăng nhập
            $query = MonPhu::query()
                ->mienPhi()
                ->active();
            
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $query->where('id_doanh_nghiep', $user->id_doanh_nghiep)
                      ->with(['doanhNghiep']);
            } elseif (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                $monPhuIds = DB::table('mon_phu')
                    ->join('mon_an', 'mon_phu.id_mon_an', '=', 'mon_an.id_mon_an')
                    ->join('danh_muc', 'mon_an.id_danh_muc', '=', 'danh_muc.id_danh_muc')
                    ->where('danh_muc.id_doanh_nghiep', $user->id_doanh_nghiep)
                    ->select('mon_phu.id_mon_phu')
                    ->distinct()
                    ->pluck('id_mon_phu');
                
                $query->whereIn('id_mon_phu', $monPhuIds);
            } else {
                $query->whereHas('monAns.danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                });
            }

            $paginator = $query->orderByDesc('id_mon_phu')->paginate($perPage);

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món phụ miễn phí',
                'data' => $paginator,
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu laymonphumienPhi error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món phụ miễn phí',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy danh sách món phụ tính phí
     */
    public function laymonphutinhphi(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            $perPage = min((int) $request->input('limit', 10), 50);

            // Chỉ lấy món phụ tính phí của doanh nghiệp của user đang đăng nhập
            $query = MonPhu::query()
                ->tinhPhi()
                ->active();
            
            if (Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $query->where('id_doanh_nghiep', $user->id_doanh_nghiep)
                      ->with(['doanhNghiep']);
            } elseif (Schema::hasColumn('mon_phu', 'id_mon_an')) {
                $monPhuIds = DB::table('mon_phu')
                    ->join('mon_an', 'mon_phu.id_mon_an', '=', 'mon_an.id_mon_an')
                    ->join('danh_muc', 'mon_an.id_danh_muc', '=', 'danh_muc.id_danh_muc')
                    ->where('danh_muc.id_doanh_nghiep', $user->id_doanh_nghiep)
                    ->select('mon_phu.id_mon_phu')
                    ->distinct()
                    ->pluck('id_mon_phu');
                
                $query->whereIn('id_mon_phu', $monPhuIds);
            } else {
                $query->whereHas('monAns.danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                });
            }

            $paginator = $query->orderByDesc('id_mon_phu')->paginate($perPage);

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món phụ tính phí',
                'data' => $paginator,
            ], 200);
        } catch (\Exception $e) {
            Log::error('MonPhu laymonphutinhphi error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món phụ tính phí',
                'details' => $e->getMessage(),
            ], 500);
        }
    }
}