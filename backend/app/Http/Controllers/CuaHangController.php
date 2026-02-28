<?php

namespace App\Http\Controllers;

use App\Models\CuaHang;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class CuaHangController extends Controller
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
     * Lấy danh sách cửa hàng
     */
    public function laydanhsachcuahang(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $perPage = (int) $request->get('perPage', 10);
            $keyword = trim($request->get('search', ''));

            // Chỉ lấy cửa hàng của doanh nghiệp của user đang đăng nhập
            $query = CuaHang::with('doanhNghiep')
                           ->where('active', 1)
                           ->where('id_doanh_nghiep', $user->id_doanh_nghiep);

            if ($keyword !== '') {
                $query->where(function($q) use ($keyword) {
                    $q->where('ten_cua_hang', 'like', '%' . $keyword . '%')
                      ->orWhere('dia_chi', 'like', '%' . $keyword . '%')
                      ->orWhere('mo_ta', 'like', '%' . $keyword . '%')
                      ->orWhere('so_dien_thoai', 'like', '%' . $keyword . '%');
                });
            }

            $paginator = $query->orderByDesc('id_cua_hang')->paginate($perPage);

            $items = $paginator->getCollection()->map(function ($item) {
                return [
                    'id_cua_hang' => $item->id_cua_hang,
                    'id_doanh_nghiep' => $item->id_doanh_nghiep,
                    'ten_cua_hang' => $item->ten_cua_hang,
                    'dia_chi' => $item->dia_chi,
                    'hinh_dai_dien' => $item->hinh_dai_dien,
                    'mo_ta' => $item->mo_ta,
                    'so_dien_thoai' => $item->so_dien_thoai,
                    'active' => (bool) $item->active,
                    'ten_doanh_nghiep' => $item->doanhNghiep ? $item->doanhNghiep->ten_doanh_nghiep : null,
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách cửa hàng',
                'data' => [
                    'current_page' => $paginator->currentPage(),
                    'data' => $items,
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang laydanhsachcuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy danh mục theo cửa hàng
     */
    public function laydanhmuccuahang($id_cua_hang): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $cuaHang = CuaHang::with('danhMucPivot')->find($id_cua_hang);
            
            if (!$cuaHang) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy cửa hàng',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xem danh mục của cửa hàng thuộc doanh nghiệp của chính user
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập danh mục của cửa hàng doanh nghiệp khác',
                ], 403);
            }

            $danhMuc = $cuaHang->danhMucPivot->map(function ($danhMuc) {
                return [
                    'id_danh_muc' => $danhMuc->id_danh_muc,
                    'ten_danh_muc' => $danhMuc->ten_danh_muc,
                    'mo_ta' => $danhMuc->mo_ta,
                    'ngay_tao' => $danhMuc->ngay_tao,
                    'ngay_cap_nhat' => $danhMuc->ngay_cap_nhat,
                    'active' => $danhMuc->pivot->active ?? true,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách danh mục của cửa hàng',
                'data' => [
                    'id_cua_hang' => $cuaHang->id_cua_hang,
                    'ten_cua_hang' => $cuaHang->ten_cua_hang,
                    'danh_muc' => $danhMuc,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang laydanhmuccuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh mục của cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy món ăn của cửa hàng
     */
    public function laymonancuahang($id_cua_hang): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $cuaHang = CuaHang::with(['danhMucPivot.monAn'])->find($id_cua_hang);
            
            if (!$cuaHang) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy cửa hàng',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xem món ăn của cửa hàng thuộc doanh nghiệp của chính user
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập món ăn của cửa hàng doanh nghiệp khác',
                ], 403);
            }

            // Lấy món ăn qua danh mục
            $monAn = collect();
            foreach ($cuaHang->danhMucPivot as $danhMuc) {
                $monAn = $monAn->merge($danhMuc->monAn);
            }

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn của cửa hàng',
                'data' => [
                    'id_cua_hang' => $cuaHang->id_cua_hang,
                    'ten_cua_hang' => $cuaHang->ten_cua_hang,
                    'mon_an' => $monAn->map(function ($monAn) {
                        return [
                            'id_mon_an' => $monAn->id_mon_an,
                            'id_danh_muc' => $monAn->id_danh_muc,
                            'ten_mon_an' => $monAn->ten_mon_an,
                            'gia' => $monAn->gia,
                            'mo_ta' => $monAn->mo_ta,
                            'url_hinh' => $monAn->url_hinh,
                            'kha_dung' => $monAn->kha_dung,
                            'ngay_tao' => $monAn->ngay_tao,
                            'ngay_cap_nhat' => $monAn->ngay_cap_nhat,
                        ];
                    }),
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang laymonancuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy món ăn của cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy món ăn của cửa hàng dựa trên mapping TrangThaiMonAn (import per dish)
     * GET /api/get-mon-an-cua-hang-theo-trang-thai/{id_cua_hang}
     */
    public function laymonantheotrangthai($id_cua_hang): JsonResponse
    {
        try {
            $user = $this->getCurrentUser(request());
            if (!$user) {
                return response()->json(['error' => true, 'message' => 'Người dùng chưa đăng nhập'], 401);
            }
            if (!$user->id_doanh_nghiep) {
                return response()->json(['error' => true, 'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'], 403);
            }

            $cuaHang = CuaHang::find($id_cua_hang);
            if (!$cuaHang) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy cửa hàng'], 404);
            }
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json(['error' => true, 'message' => 'Bạn không có quyền truy cập món ăn của cửa hàng doanh nghiệp khác'], 403);
            }

            // Lấy qua quan hệ hasManyThrough đã định nghĩa trong model CuaHang->monAns()
            // và gộp thêm monPhus nếu cấu trúc hỗ trợ
            $with = ['danhMuc'];
            if (\Schema::hasTable('monan_monphu') && \Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }

            $monAn = $cuaHang->monAns()->with($with)->get();

            $data = $monAn->map(function($item) {
                // Lấy addon (món phụ) tương tự MonAnController
                $addons = [];
                if ($item->relationLoaded('monPhus')) {
                    $addons = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values()->all();
                }
                if (empty($addons) && \Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = \App\Models\MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addons = $query->applied()->get();
                    } else {
                        $addons = $query->active()->get();
                    }
                }

                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => method_exists($item, 'getGiaFormattedAttribute') ? $item->getGiaFormattedAttribute() : null,
                    'url_hinh' => $item->url_hinh,
                    // Mặc định coi là khả dụng nếu đang được import (mapping tồn tại)
                    'kha_dung' => true,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => collect($addons)->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                            'active' => $monPhu->active,
                        ];
                    }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn của cửa hàng (theo mapping)',
                'data' => $data,
            ], 200);
        } catch (\Exception $e) {
            \Log::error('CuaHang laymonantheotrangthai error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy món ăn của cửa hàng (mapping)',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Import (nhận) danh sách món về cửa hàng bằng cách tạo mapping TrangThaiMonAn
     * POST /api/post-cua-hang-nhan-mon
     * body: { id_cua_hang: number, mon_an_ids: number[] }
     */
    public function nhanmon(Request $request): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        if (!$user) {
            return response()->json(['error' => true, 'message' => 'Người dùng chưa đăng nhập'], 401);
        }
        if (!$user->id_doanh_nghiep) {
            return response()->json(['error' => true, 'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'id_cua_hang' => 'required|integer|exists:cua_hang,id_cua_hang',
            'mon_an_ids' => 'required|array|min:1',
            'mon_an_ids.*' => 'integer|exists:mon_an,id_mon_an',
        ]);
        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        $id_cua_hang = (int) $request->id_cua_hang;
        $ids = array_values(array_unique(array_map('intval', (array) $request->mon_an_ids)));

        $cuaHang = CuaHang::find($id_cua_hang);
        if (!$cuaHang) {
            return response()->json(['error' => true, 'message' => 'Không tìm thấy cửa hàng'], 404);
        }
        if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json(['error' => true, 'message' => 'Bạn không có quyền thao tác với cửa hàng của doanh nghiệp khác'], 403);
        }

        // Chỉ cho phép nhận các món thuộc doanh nghiệp của user (qua danh mục)
        $validMonIds = \App\Models\MonAn::whereIn('id_mon_an', $ids)
            ->whereHas('danhMuc', function($q) use ($user) {
                $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
            })
            ->pluck('id_mon_an')->all();
        if (empty($validMonIds)) {
            return response()->json([
                'error' => true,
                'message' => 'Danh sách món không hợp lệ cho doanh nghiệp của bạn',
            ], 422);
        }

        foreach ($validMonIds as $id_mon_an) {
            \App\Models\TrangThaiMonAn::updateOrCreate(
                [
                    'id_cua_hang' => $id_cua_hang,
                    'id_mon_an' => $id_mon_an,
                ],
                [
                    'trang_thai' => 'con', // nhận về => còn món
                    'active' => 1,
                ]
            );
        }

        return response()->json([
            'error' => false,
            'message' => 'Nhận món về cửa hàng thành công',
            'data' => [
                'id_cua_hang' => $id_cua_hang,
                'so_mon_nhan' => count($validMonIds),
            ],
        ], 200);
    }

    /**
     * Xóa món ăn khỏi cửa hàng (gỡ mapping TrangThaiMonAn)
     * DELETE /api/delete-cua-hang-mon/{id_cua_hang}/{id_mon_an}
     */
    public function xoamonkhoicuahang($id_cua_hang, $id_mon_an): JsonResponse
    {
        try {
            $user = $this->getCurrentUser(request());
            if (!$user) {
                return response()->json(['error' => true, 'message' => 'Người dùng chưa đăng nhập'], 401);
            }
            if (!$user->id_doanh_nghiep) {
                return response()->json(['error' => true, 'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'], 403);
            }

            $cuaHang = CuaHang::find((int)$id_cua_hang);
            if (!$cuaHang) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy cửa hàng'], 404);
            }
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json(['error' => true, 'message' => 'Bạn không có quyền thao tác với cửa hàng của doanh nghiệp khác'], 403);
            }

            // Chỉ cho phép gỡ các món thuộc doanh nghiệp của user (qua danh mục của món)
            $isValidDish = \App\Models\MonAn::where('id_mon_an', (int)$id_mon_an)
                ->whereHas('danhMuc', function($q) use ($user) {
                    $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                })->exists();
            if (!$isValidDish) {
                return response()->json(['error' => true, 'message' => 'Món ăn không thuộc doanh nghiệp của bạn'], 403);
            }

            $deleted = \App\Models\TrangThaiMonAn::where('id_cua_hang', (int)$id_cua_hang)
                ->where('id_mon_an', (int)$id_mon_an)
                ->delete();

            return response()->json([
                'error' => false,
                'message' => $deleted ? 'Đã xóa món khỏi cửa hàng' : 'Món chưa có trong cửa hàng',
                'data' => [
                    'id_cua_hang' => (int)$id_cua_hang,
                    'id_mon_an' => (int)$id_mon_an,
                    'da_xoa' => (int)$deleted,
                ],
            ], 200);
        } catch (\Exception $e) {
            \Log::error('CuaHang xoamonkhoicuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa món khỏi cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy chi tiết cửa hàng theo ID
     */
    public function laychitietcuahang($id_cua_hang): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            // Sử dụng danhMucPivot và load monAn để tránh N+1 query (chỉ lấy active = 1)
            $cuaHang = CuaHang::with(['doanhNghiep', 'danhMucPivot.monAn'])
                              ->where('active', 1)
                              ->find($id_cua_hang);
            
            if (!$cuaHang) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy cửa hàng',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xem cửa hàng của doanh nghiệp của chính user
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập cửa hàng của doanh nghiệp khác',
                ], 403);
            }

            // Lấy món ăn qua danh mục
            $monAn = collect();
            foreach ($cuaHang->danhMucPivot as $danhMuc) {
                $monAn = $monAn->merge($danhMuc->monAn);
            }

            return response()->json([
                'error' => false,
                'message' => 'Chi tiết cửa hàng',
                'data' => [
                    'id_cua_hang' => $cuaHang->id_cua_hang,
                    'id_doanh_nghiep' => $cuaHang->id_doanh_nghiep,
                    'ten_cua_hang' => $cuaHang->ten_cua_hang,
                    'dia_chi' => $cuaHang->dia_chi,
                    'hinh_dai_dien' => $cuaHang->hinh_dai_dien,
                    'mo_ta' => $cuaHang->mo_ta,
                    'so_dien_thoai' => $cuaHang->so_dien_thoai,
                    'active' => (bool) $cuaHang->active,
                    'doanh_nghiep' => $cuaHang->doanhNghiep ? [
                        'id_doanh_nghiep' => $cuaHang->doanhNghiep->id_doanh_nghiep,
                        'ten_doanh_nghiep' => $cuaHang->doanhNghiep->ten_doanh_nghiep,
                        'dia_chi' => $cuaHang->doanhNghiep->dia_chi,
                    ] : null,
                    'danh_muc' => $cuaHang->danhMucPivot->map(function ($danhMuc) {
                        return [
                            'id_danh_muc' => $danhMuc->id_danh_muc,
                            'ten_danh_muc' => $danhMuc->ten_danh_muc,
                            'mo_ta' => $danhMuc->mo_ta,
                            'active' => $danhMuc->pivot->active ?? true,
                        ];
                    }),
                    'mon_an' => $monAn->map(function ($monAn) {
                        return [
                            'id_mon_an' => $monAn->id_mon_an,
                            'ten_mon_an' => $monAn->ten_mon_an,
                            'gia' => $monAn->gia,
                            'mo_ta' => $monAn->mo_ta,
                            'url_hinh' => $monAn->url_hinh,
                            'kha_dung' => $monAn->kha_dung,
                        ];
                    }),
                    'created_at' => $cuaHang->created_at,
                    'updated_at' => $cuaHang->updated_at,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang laychitietcuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Tạo cửa hàng mới
     */
    public function taocuahang(Request $request): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập',
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'id_doanh_nghiep' => 'required|integer|exists:doanh_nghiep,id_doanh_nghiep',
            'ten_cua_hang' => 'required|string|max:255',
            'dia_chi' => 'required|string|max:500',
            'hinh_dai_dien' => 'nullable|string|max:500',
            'mo_ta' => 'nullable|string',
            'so_dien_thoai' => 'nullable|string|max:20',
            'active' => 'nullable|boolean',
        ], [
            'id_doanh_nghiep.required' => 'ID doanh nghiệp là bắt buộc',
            'id_doanh_nghiep.exists' => 'Doanh nghiệp không tồn tại',
            'ten_cua_hang.required' => 'Tên cửa hàng là bắt buộc',
            'dia_chi.required' => 'Địa chỉ là bắt buộc',
            'ten_cua_hang.max' => 'Tên cửa hàng không được quá 255 ký tự',
            'dia_chi.max' => 'Địa chỉ không được quá 500 ký tự',
            'so_dien_thoai.max' => 'Số điện thoại không được quá 20 ký tự',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $validator->validated();
            
            // Kiểm tra authorization: chỉ cho phép tạo cửa hàng cho doanh nghiệp của chính user
            if ($data['id_doanh_nghiep'] != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền tạo cửa hàng cho doanh nghiệp khác',
                ], 403);
            }

            $data['active'] = $data['active'] ?? true;

            $cuaHang = CuaHang::create($data);

            return response()->json([
                'error' => false,
                'message' => 'Tạo cửa hàng thành công',
                'data' => $cuaHang,
            ], 201);
        } catch (\Exception $e) {
            Log::error('CuaHang taocuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cập nhật cửa hàng
     */
    public function capnhatcuahang(Request $request, $id_cua_hang): JsonResponse
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập',
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
            ], 403);
        }

        $cuaHang = CuaHang::find($id_cua_hang);
        
        if (!$cuaHang) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy cửa hàng',
            ], 404);
        }

        // Kiểm tra authorization: chỉ cho phép cập nhật cửa hàng của doanh nghiệp của chính user
        if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền cập nhật cửa hàng của doanh nghiệp khác',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'id_doanh_nghiep' => 'sometimes|integer|exists:doanh_nghiep,id_doanh_nghiep',
            'ten_cua_hang' => 'sometimes|string|max:255',
            'dia_chi' => 'sometimes|string|max:500',
            'hinh_dai_dien' => 'sometimes|string|max:500',
            'mo_ta' => 'sometimes|string',
            'so_dien_thoai' => 'sometimes|string|max:20',
            'active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $validator->validated();
            
            // Nếu có id_doanh_nghiep trong request, kiểm tra lại authorization
            if (isset($data['id_doanh_nghiep']) && $data['id_doanh_nghiep'] != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền chuyển cửa hàng sang doanh nghiệp khác',
                ], 403);
            }
            
            $cuaHang->update($data);
            $cuaHang->refresh();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật cửa hàng thành công',
                'data' => $cuaHang,
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang capnhatcuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Xóa cửa hàng (soft delete - cập nhật active = 0)
     */
    public function xoacuahang($id_cua_hang): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $cuaHang = CuaHang::find($id_cua_hang);
            
            if (!$cuaHang) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy cửa hàng',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép xóa cửa hàng của doanh nghiệp của chính user
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền xóa cửa hàng của doanh nghiệp khác',
                ], 403);
            }

            // Kiểm tra xem cửa hàng đã bị xóa chưa
            if ($cuaHang->active == 0) {
                return response()->json([
                    'error' => true,
                    'message' => 'Cửa hàng đã bị xóa trước đó',
                ], 400);
            }

            // Soft delete: Cập nhật active = 0 thay vì xóa vĩnh viễn
            $cuaHang->active = 0;
            $cuaHang->save();

            return response()->json([
                'error' => false,
                'message' => 'Xóa cửa hàng thành công',
                'data' => $cuaHang,
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang xoacuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Khôi phục cửa hàng đã xóa
     */
    public function khoiphuccuahang($id_cua_hang): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $cuaHang = CuaHang::find($id_cua_hang);
            
            if (!$cuaHang) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy cửa hàng',
                ], 404);
            }

            // Kiểm tra authorization: chỉ cho phép khôi phục cửa hàng của doanh nghiệp của chính user
            if ($cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền khôi phục cửa hàng của doanh nghiệp khác',
                ], 403);
            }

            // Kiểm tra xem cửa hàng có bị xóa không
            if ($cuaHang->active == 1) {
                return response()->json([
                    'error' => true,
                    'message' => 'Cửa hàng đang hoạt động bình thường',
                ], 400);
            }

            // Khôi phục: Cập nhật active = 1
            $cuaHang->active = 1;
            $cuaHang->save();

            return response()->json([
                'error' => false,
                'message' => 'Khôi phục cửa hàng thành công',
                'data' => $cuaHang,
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang khoiphuccuahang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi khôi phục cửa hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Tìm kiếm cửa hàng
     */
    public function timkiemcuahang(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'trang_thai' => 'error',
                    'thong_bao' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'trang_thai' => 'error',
                    'thong_bao' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            $q = trim($request->input('q', ''));
            $perPage = min((int) $request->input('limit', 10), 50);

            // Chỉ tìm kiếm cửa hàng của doanh nghiệp của user đang đăng nhập
            $query = CuaHang::with('doanhNghiep')
                           ->where('active', 1)
                           ->where('id_doanh_nghiep', $user->id_doanh_nghiep);

            if ($q !== '') {
                $query->where(function($subQuery) use ($q) {
                    $subQuery->where('ten_cua_hang', 'like', '%' . $q . '%')
                             ->orWhere('dia_chi', 'like', '%' . $q . '%')
                             ->orWhere('mo_ta', 'like', '%' . $q . '%')
                             ->orWhere('so_dien_thoai', 'like', '%' . $q . '%');
                });
            }

            $paginator = $query->orderByDesc('id_cua_hang')->paginate($perPage);

            return response()->json([
                'trang_thai' => 'success',
                'du_lieu' => $paginator,
                'thong_bao' => 'Tìm kiếm cửa hàng thành công',
                'tong_so' => $paginator->total(),
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang timkiemcuahang error: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Lỗi khi tìm kiếm cửa hàng',
                'chi_tiet' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy cửa hàng theo doanh nghiệp
     */
    public function laycuahangtheodoanhnghiep($id_doanh_nghiep): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser(request());
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                ], 403);
            }

            // Kiểm tra authorization: chỉ cho phép lấy cửa hàng của doanh nghiệp của chính user
            if ($id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập cửa hàng của doanh nghiệp khác',
                ], 403);
            }

            $cuaHang = CuaHang::where('id_doanh_nghiep', $id_doanh_nghiep)
                              ->where('active', 1)
                              ->orderBy('ten_cua_hang')
                              ->get();

            return response()->json([
                'error' => false,
                'message' => 'Danh sách cửa hàng theo doanh nghiệp',
                'data' => $cuaHang,
            ], 200);
        } catch (\Exception $e) {
            Log::error('CuaHang laycuahangtheodoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy cửa hàng theo doanh nghiệp',
                'details' => $e->getMessage(),
            ], 500);
        }
    }
}
