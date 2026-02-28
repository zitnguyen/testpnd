<?php

namespace App\Http\Controllers;

use App\Models\MonAn;
use App\Models\User;
use App\Models\DanhMuc;
use App\Models\MonPhu;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Support\Facades\Schema;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class MonAnController extends Controller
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

     // GET /api/get-mon-an - Lấy danh sách tất cả món ăn
    public function laydanhsachmonan(Request $request)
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

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            
            // Chỉ lấy món ăn thuộc các danh mục của doanh nghiệp của user đang đăng nhập
            $monAn = MonAn::with($with)
                         ->active()
                         ->whereHas('danhMuc', function($query) use ($user) {
                             $query->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                         })
                         ->get();
            
            $data = $monAn->map(function($item) {
                // HỢP NHẤT món kèm từ pivot và legacy id_mon_an, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });
            
            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laydanhsachmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-chi-tiet/{id} - Lấy chi tiết 1 món ăn
    public function laychitietmonan(Request $request, $id_mon_an)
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

            // Guard: chỉ load quan hệ monPhus nếu bảng/pivot tồn tại để tránh 500 khi DB chưa có
            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            $monAn = MonAn::with($with)->find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Lấy danh sách món kèm: ưu tiên pivot, fallback id_mon_an nếu pivot rỗng
            $addons = [];
            if ($monAn->relationLoaded('monPhus')) {
                // BẢNG LIST/CHI TIẾT: chỉ lấy các món phụ đang áp dụng (trang_thai_mon_phu = 1)
                $addons = $monAn->monPhus->filter(function ($mp) {
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                    }
                    return (int)($mp->active ?? 0) === 1;
                })->values()->all();
            }
            if (empty($addons) && \Schema::hasColumn('mon_phu', 'id_mon_an')) {
                $query = MonPhu::where('id_mon_an', $monAn->id_mon_an);
                if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                    $addons = $query->applied()->get();
                } else {
                    $addons = $query->active()->get();
                }
            }

            $data = [
                'id_mon_an' => $monAn->id_mon_an,
                'id_danh_muc' => $monAn->id_danh_muc,
                'ten_mon_an' => $monAn->ten_mon_an,
                'mo_ta' => $monAn->mo_ta,
                'gia' => $monAn->gia,
                'gia_formatted' => $monAn->getGiaFormattedAttribute(),
                'url_hinh' => $monAn->url_hinh,
                'active' => $monAn->active,
                'danh_muc' => [
                    'id_danh_muc' => optional($monAn->danhMuc)->id_danh_muc,
                    'ten_danh_muc' => optional($monAn->danhMuc)->ten_danh_muc,
                ],
                'mon_phus' => collect($addons)->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                            'active' => $monPhu->active,
                            'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                            'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                        ];
                    }),
                'created_at' => $monAn->created_at,
                'updated_at' => $monAn->updated_at,
            ];

            return response()->json([
                'error' => false,
                'message' => 'Chi tiết món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laychitietmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-theo-danh-muc/{id} - Lấy món ăn theo danh mục
    public function laymonantheoddanhmuc(Request $request, $id_danh_muc)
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

            // Kiểm tra danh mục có thuộc doanh nghiệp của user không
            $danhMuc = DanhMuc::find($id_danh_muc);
            if (!$danhMuc) {
                return response()->json([
                    'error' => true,
                    'message' => 'Danh mục không tồn tại',
                    'data' => []
                ], 404);
            }

            if ($danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập danh mục của doanh nghiệp khác',
                    'data' => []
                ], 403);
            }

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            $monAn = MonAn::where('id_danh_muc', $id_danh_muc)
                          ->active()
                          ->with($with)
                          ->get();

            $data = $monAn->map(function($item) {
                // Lấy danh sách món kèm: gộp cả pivot và legacy id_mon_an, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn theo danh mục',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laymonantheoddanhmuc error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy món ăn theo danh mục',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an - Tạo món ăn mới
    public function taomonan(Request $request)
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
            'id_danh_muc' => 'required|exists:danh_muc,id_danh_muc',
            'ten_mon_an' => 'required|string|max:255',
            'mo_ta' => 'nullable|string',
            'gia' => 'required|numeric|min:0',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            'active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Validation error',
                'details' => $validator->errors()
            ], 422);
        }

        // Kiểm tra danh mục có thuộc doanh nghiệp của user không
        $danhMuc = DanhMuc::find($request->id_danh_muc);
        if (!$danhMuc || $danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền tạo món ăn cho danh mục của doanh nghiệp khác'
            ], 403);
        }

        try {
            // Upload ảnh lên Cloudinary nếu được cấu hình, ngược lại lưu tạm vào storage (dev fallback)
            $urlHinh = null;

            if (!$request->hasFile('image') || !$request->file('image')->isValid()) {
                // Should not happen because validator requires 'image' on create, but guard anyway
                return response()->json([
                    'error' => true,
                    'message' => 'Ảnh không hợp lệ hoặc không được gửi',
                ], 422);
            }

            try {
                $cloudinaryConfigured = env('CLOUDINARY_API_KEY') && env('CLOUDINARY_API_KEY') !== 'your_api_key';
                if ($cloudinaryConfigured) {
                    $uploadedFile = Cloudinary::upload($request->file('image')->getRealPath(), [
                        'folder' => 'mon-an'
                    ]);
                    // uploadedFile may be an object or array depending on package version
                    if (is_object($uploadedFile) && method_exists($uploadedFile, 'getSecurePath')) {
                        $urlHinh = $uploadedFile->getSecurePath();
                    } elseif (is_array($uploadedFile) && isset($uploadedFile['secure_url'])) {
                        $urlHinh = $uploadedFile['secure_url'];
                    } else {
                        // unexpected shape
                        throw new \Exception('Cloudinary upload returned unexpected response');
                    }
                } else {
                    // Fallback: store locally in storage/app/public/mon-an
                    $path = $request->file('image')->store('public/mon-an');
                    $urlHinh = Storage::url($path);
                }
            } catch (\Throwable $e) {
                Log::error('MonAn taomonan upload error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
                return response()->json([
                    'error' => true,
                    'message' => 'Lỗi khi tạo món ăn',
                    'details' => $e->getMessage(),
                ], 500);
            }

            $monAn = MonAn::create([
                'id_danh_muc' => $request->id_danh_muc,
                'ten_mon_an' => $request->ten_mon_an,
                'mo_ta' => $request->mo_ta,
                'gia' => $request->gia,
                'url_hinh' => $urlHinh,
                'active' => $request->active ?? 1
            ]);

            return response()->json([
                'error' => false,
                'message' => 'Tạo món ăn thành công',
                'data' => $monAn
            ], 201);

        } catch (\Exception $e) {
            // Log detailed info to help debug null/array offset issues
            try {
                Log::error('MonAn taomonan error: ' . $e->getMessage(), [
                    'trace' => $e->getTraceAsString(),
                    'request_keys' => array_keys($request->all()),
                    'has_file_image' => $request->hasFile('image'),
                ]);
            } catch (\Throwable $inner) {
                // fallback logging
                Log::error('MonAn taomonan error (logging failed): ' . $e->getMessage());
            }

            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // PUT /api/put-mon-an-cap-nhat/{id} - Cập nhật món ăn
    public function capnhatmonan(Request $request, $id_mon_an)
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

        $monAn = MonAn::find($id_mon_an);
        
        if (!$monAn) {
            return response()->json([
                'error' => true,
                'message' => 'Món ăn không tồn tại'
            ], 404);
        }

        // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
        if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền cập nhật món ăn của doanh nghiệp khác'
            ], 403);
        }

        // Nếu có thay đổi danh mục, kiểm tra danh mục mới có thuộc doanh nghiệp của user không
        if ($request->has('id_danh_muc') && $request->id_danh_muc != $monAn->id_danh_muc) {
            $danhMucMoi = DanhMuc::find($request->id_danh_muc);
            if (!$danhMucMoi || $danhMucMoi->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền chuyển món ăn sang danh mục của doanh nghiệp khác'
                ], 403);
            }
        }

        $validator = Validator::make($request->all(), [
            'id_danh_muc' => 'exists:danh_muc,id_danh_muc',
            'ten_mon_an' => 'string|max:255',
            'mo_ta' => 'nullable|string',
            'gia' => 'numeric|min:0',
            'image' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Validation error',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            // Nếu có ảnh mới, upload lên Cloudinary nếu có cấu hình, ngược lại lưu tạm
            if ($request->hasFile('image') && $request->file('image')->isValid()) {
                try {
                    $cloudinaryConfigured = env('CLOUDINARY_API_KEY') && env('CLOUDINARY_API_KEY') !== 'your_api_key';
                    if ($cloudinaryConfigured) {
                        $uploadedFile = Cloudinary::upload($request->file('image')->getRealPath(), [
                            'folder' => 'mon-an'
                        ]);
                        if (is_object($uploadedFile) && method_exists($uploadedFile, 'getSecurePath')) {
                            $monAn->url_hinh = $uploadedFile->getSecurePath();
                        } elseif (is_array($uploadedFile) && isset($uploadedFile['secure_url'])) {
                            $monAn->url_hinh = $uploadedFile['secure_url'];
                        } else {
                            throw new \Exception('Cloudinary upload returned unexpected response');
                        }
                    } else {
                        $path = $request->file('image')->store('public/mon-an');
                        $monAn->url_hinh = Storage::url($path);
                    }
                } catch (\Throwable $e) {
                    Log::error('MonAn capnhatmonan upload error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
                    return response()->json([
                        'error' => true,
                        'message' => 'Lỗi khi cập nhật ảnh món ăn',
                        'details' => $e->getMessage(),
                    ], 500);
                }
            }

            // Cập nhật các field khác
            if ($request->has('id_danh_muc')) $monAn->id_danh_muc = $request->id_danh_muc;
            // Sử dụng input() để lấy giá trị kể cả multipart/form-data và tránh bỏ sót
            if ($request->exists('ten_mon_an')) {
                $ten = trim((string) $request->input('ten_mon_an'));
                if ($ten !== '') {
                    $monAn->ten_mon_an = $ten;
                }
            }
            if ($request->has('mo_ta')) $monAn->mo_ta = $request->mo_ta;
            if ($request->has('gia')) $monAn->gia = $request->gia;
            if ($request->has('active')) $monAn->active = $request->active;
            
            $monAn->save();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật món ăn thành công',
                'data' => $monAn
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn capnhatmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE /api/delete-mon-an/{id} - Xóa món ăn
    public function xoamonan(Request $request, $id_mon_an)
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

            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền xóa món ăn của doanh nghiệp khác'
                ], 403);
            }

            $monAn->delete();

            return response()->json([
                'error' => false,
                'message' => 'Xóa món ăn thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn xoamonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-tim-kiem - Tìm kiếm món ăn
    public function timkiemmonan(Request $request)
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

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            
            // Chỉ tìm kiếm trong món ăn thuộc các danh mục của doanh nghiệp của user
            $query = MonAn::with($with)
                         ->active()
                         ->whereHas('danhMuc', function($q) use ($user) {
                             $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                         });

            // Tìm theo tên món ăn
            if ($request->has('ten_mon_an')) {
                $query->where('ten_mon_an', 'like', '%' . $request->ten_mon_an . '%');
            }

            // Tìm theo danh mục
            if ($request->has('id_danh_muc')) {
                $query->where('id_danh_muc', $request->id_danh_muc);
            }

            // Tìm theo khoảng giá
            if ($request->has('gia_min')) {
                $query->where('gia', '>=', $request->gia_min);
            }
            if ($request->has('gia_max')) {
                $query->where('gia', '<=', $request->gia_max);
            }

            $monAn = $query->get();

            $data = $monAn->map(function($item) {
                // Gộp món kèm từ pivot và legacy, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Kết quả tìm kiếm món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn timkiemmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tìm kiếm món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an-gan-mon-phu/{id_mon_an} - Gán món phụ cho món ăn
    public function ganmonphu(Request $request, $id_mon_an)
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
            'mon_phu_ids' => 'nullable|array',
            'mon_phu_ids.*' => 'exists:mon_phu,id_mon_phu',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Sync món phụ (sẽ xóa các món phụ cũ và thêm món phụ mới)
            $ids = $request->mon_phu_ids ?? [];
            // Không có thay đổi
            if (empty($ids)) {
                return response()->json([
                    'error' => false,
                    'message' => 'Không có thay đổi món kèm',
                    'data' => [
                        'id_mon_an' => $monAn->id_mon_an,
                    ],
                ]);
            }

            // Xác thực bổ sung: chỉ nhận những id_mon_phu cùng doanh nghiệp và đang active
            $ids = array_values(array_unique(array_map('intval', (array) $ids)));
            $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
            if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
            }
            $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
            if (empty($validIds)) {
                return response()->json([
                    'error' => true,
                    'message' => 'Danh sách món kèm không hợp lệ',
                    'details' => ['mon_phu_ids' => ['Không có id hợp lệ thuộc doanh nghiệp của bạn']],
                ], 422);
            }
            if (\Schema::hasTable('monan_monphu')) {
                $monAn->monPhus()->sync($validIds);
                // Nếu có cột trạng thái trên mon_phu, cập nhật theo lựa chọn
                if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                    // Đặt 1 cho những món phụ được chọn
                    MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                    // Đặt 0 cho những món phụ khác đang gắn với món này nhưng không còn trong danh sách
                    try {
                        $currentIds = $monAn->monPhus()->pluck('mon_phu.id_mon_phu')->all();
                        $toDisable = array_diff($currentIds, $validIds);
                        if (!empty($toDisable)) {
                            MonPhu::whereIn('id_mon_phu', $toDisable)->update(['trang_thai_mon_phu' => 0]);
                        }
                    } catch (\Throwable $t) {}
                }
            } else {
                // Fallback legacy mode: dùng cột id_mon_an trên bảng mon_phu (nếu có)
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    // Một số schema cũ đặt id_mon_an NOT NULL nên không thể đặt NULL.
                    // Nếu không chọn gì (ids rỗng) thì giữ nguyên liên kết cũ để tránh lỗi ràng buộc.
                    if (!empty($validIds)) {
                        // Gán mới
                        MonPhu::whereIn('id_mon_phu', $validIds)->update(['id_mon_an' => $monAn->id_mon_an]);
                        // Cố gắng gỡ những món kèm không còn trong danh sách
                        try {
                            MonPhu::where('id_mon_an', $monAn->id_mon_an)
                                ->whereNotIn('id_mon_phu', $validIds)
                                ->update(['id_mon_an' => null]);
                        } catch (\Throwable $t) {
                            // Nếu cột id_mon_an NOT NULL, thao tác này sẽ thất bại — bỏ qua để tránh 500
                        }
                        // Cập nhật cột trạng thái mới nếu có
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                            try {
                                MonPhu::where('id_mon_an', $monAn->id_mon_an)
                                    ->whereNotIn('id_mon_phu', $validIds)
                                    ->update(['trang_thai_mon_phu' => 0]);
                            } catch (\Throwable $t) {}
                        }
                    }
                } else {
                    throw new \Exception('Không tìm thấy cấu trúc lưu món kèm (thiếu bảng pivot và cột id_mon_an).');
                }
            }

            // Chỉ load quan hệ khi bảng pivot tồn tại để tránh lỗi 1146
            if (\Schema::hasTable('monan_monphu') && \Schema::hasTable('mon_phu')) {
                $monAn->load('monPhus');
            }

            return response()->json([
                'error' => false,
                'message' => 'Gán món phụ cho món ăn thành công',
                'data' => [
                    'id_mon_an' => $monAn->id_mon_an,
                    'ten_mon_an' => $monAn->ten_mon_an,
                    'mon_phus' => $monAn->monPhus->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                        ];
                    })
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn ganmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi gán món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE /api/delete-mon-an-go-mon-phu/{id_mon_an}/{id_mon_phu} - Gỡ món phụ khỏi món ăn
    public function gomonphu(Request $request, $id_mon_an, $id_mon_phu)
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

            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Detach món phụ
            $monAn->monPhus()->detach($id_mon_phu);

            return response()->json([
                'error' => false,
                'message' => 'Gỡ món phụ khỏi món ăn thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn gomonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi gỡ món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an-them-mon-phu/{id_mon_an} - Thêm món phụ vào món ăn (không xóa món cũ)
    public function themmonphu(Request $request, $id_mon_an)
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
            'mon_phu_ids' => 'required|array',
            'mon_phu_ids.*' => 'exists:mon_phu,id_mon_phu',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Attach món phụ (giữ nguyên món cũ)
            $ids = $request->mon_phu_ids ?? [];
            if (\Schema::hasTable('monan_monphu')) {
                if (!empty($ids)) {
                    // Lọc id hợp lệ theo DN
                    $ids = array_values(array_unique(array_map('intval', (array) $ids)));
                    $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
                    if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                        $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                    }
                    $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
                    if (!empty($validIds)) {
                        $monAn->monPhus()->syncWithoutDetaching($validIds);
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                        }
                    }
                }
            } else {
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    if (!empty($ids)) {
                        $ids = array_values(array_unique(array_map('intval', (array) $ids)));
                        $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
                        if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                            $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                        }
                        $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
                        if (!empty($validIds)) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['id_mon_an' => $monAn->id_mon_an]);
                            if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                                MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                            }
                        }
                    }
                } else {
                    throw new \Exception('Không tìm thấy cấu trúc lưu món kèm (thiếu bảng pivot và cột id_mon_an).');
                }
            }

            if (\Schema::hasTable('monan_monphu') && \Schema::hasTable('mon_phu')) {
                $monAn->load('monPhus');
            }

            return response()->json([
                'error' => false,
                'message' => 'Thêm món phụ vào món ăn thành công',
                'data' => [
                    'id_mon_an' => $monAn->id_mon_an,
                    'ten_mon_an' => $monAn->ten_mon_an,
                    'mon_phus' => $monAn->monPhus->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                        ];
                    })
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn themmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi thêm món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}