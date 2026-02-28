<?php

namespace App\Http\Controllers;

use App\Models\DoanhNghiep;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Cloudinary\Configuration\Configuration;
use Cloudinary\Api\Upload\UploadApi;

class DoanhNghiepController extends Controller
{
    /**
     * Lấy danh sách doanh nghiệp
     */
    public function laydanhsachdoanhnghiep(Request $request): JsonResponse
    {
        try {
            $perPage = (int) $request->get('perPage', 10);
            $keyword = trim($request->get('search', ''));

            $query = DoanhNghiep::query();

            if ($keyword !== '') {
                $query->where('ten_doanh_nghiep', 'like', '%' . $keyword . '%')
                      ->orWhere('dia_chi', 'like', '%' . $keyword . '%');
            }

            $paginator = $query->orderByDesc('id_doanh_nghiep')->paginate($perPage);

            $items = $paginator->getCollection()->map(function ($item) {
                return [
                    'id_doanh_nghiep' => $item->id_doanh_nghiep,
                    'ten_doanh_nghiep' => $item->ten_doanh_nghiep,
                    'dia_chi' => $item->dia_chi,
                    'hinh_dai_dien' => $item->hinh_dai_dien,
                    'mo_ta' => $item->mo_ta,
                    'active' => (bool) $item->active,
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách doanh nghiệp',
                'data' => [
                    'current_page' => $paginator->currentPage(),
                    'data' => $items,
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('DoanhNghiep laydanhsachdoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách doanh nghiệp',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy chi tiết doanh nghiệp theo ID
     */
    public function laychitietdoanhnghiep($id_doanh_nghiep): JsonResponse
    {
        try {
            //thêm s vào with('cuaHang')
            $doanhNghiep = DoanhNghiep::with('cuaHangs')->find($id_doanh_nghiep);
            
            if (!$doanhNghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy doanh nghiệp',
                ], 404);
            }

            return response()->json([
                'error' => false,
                'message' => 'Chi tiết doanh nghiệp',
                'data' => [
                    'id_doanh_nghiep' => $doanhNghiep->id_doanh_nghiep,
                    'ten_doanh_nghiep' => $doanhNghiep->ten_doanh_nghiep,
                    'dia_chi' => $doanhNghiep->dia_chi,
                    'hinh_dai_dien' => $doanhNghiep->hinh_dai_dien,
                    'mo_ta' => $doanhNghiep->mo_ta,
                    'active' => (bool) $doanhNghiep->active,
                    //thêm s vào cuaHang
                    'cua_hang' => $doanhNghiep->cuaHangs->map(function ($cuaHang) {
                        return [
                            'id_cua_hang' => $cuaHang->id_cua_hang,
                            'ten_cua_hang' => $cuaHang->ten_cua_hang,
                            'dia_chi' => $cuaHang->dia_chi,
                        ];
                    }),
                    'created_at' => $doanhNghiep->created_at,
                    'updated_at' => $doanhNghiep->updated_at,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('DoanhNghiep laychitietdoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết doanh nghiệp',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Tạo doanh nghiệp mới
     */
    public function taodoanhnghiep(Request $request): JsonResponse
{
    $validator = Validator::make($request->all(), [
        'ten_doanh_nghiep' => 'required|string|max:255',
        'dia_chi' => 'required|string|max:500',
        'hinh_dai_dien' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // Thay đổi: cho phép upload file
        'mo_ta' => 'nullable|string',
        'active' => 'nullable|boolean',
    ], [
        'ten_doanh_nghiep.required' => 'Tên doanh nghiệp là bắt buộc',
        'dia_chi.required' => 'Địa chỉ là bắt buộc',
        'hinh_dai_dien.image' => 'File phải là ảnh',
        'hinh_dai_dien.max' => 'Ảnh không được vượt quá 5MB',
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
        $data['active'] = $data['active'] ?? true;

        // Nếu có upload ảnh
        if ($request->hasFile('hinh_dai_dien')) {
            // Cấu hình Cloudinary
            Configuration::instance([
                'cloud' => [
                    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                    'api_key'    => env('CLOUDINARY_API_KEY'),
                    'api_secret' => env('CLOUDINARY_API_SECRET'),
                ],
                'url' => [
                    'secure' => true,
                ],
            ]);

            // Upload lên Cloudinary
            $uploadApi = new UploadApi();
            $uploaded = $uploadApi->upload($request->file('hinh_dai_dien')->getRealPath(), [
                'folder' => 'doanh-nghiep',
                'resource_type' => 'image',
            ]);

            $data['hinh_dai_dien'] = $uploaded['secure_url'] ?? null;
        }

        $doanhNghiep = DoanhNghiep::create($data);

        return response()->json([
            'error' => false,
            'message' => 'Tạo doanh nghiệp thành công',
            'data' => $doanhNghiep,
        ], 201);
    } catch (\Exception $e) {
        Log::error('DoanhNghiep taodoanhnghiep error: ' . $e->getMessage());
        return response()->json([
            'error' => true,
            'message' => 'Lỗi khi tạo doanh nghiệp',
            'details' => $e->getMessage(),
        ], 500);
    }
}

   /**
 * Cập nhật doanh nghiệp
 */
public function capnhatdoanhnghiep(Request $request, $id_doanh_nghiep): JsonResponse
{
    $doanhNghiep = DoanhNghiep::find($id_doanh_nghiep);
    
    if (!$doanhNghiep) {
        return response()->json([
            'error' => true,
            'message' => 'Không tìm thấy doanh nghiệp',
        ], 404);
    }

    // Tách validation cho file và text
    $rules = [
        'ten_doanh_nghiep' => 'sometimes|string|max:255',
        'dia_chi' => 'sometimes|string|max:500',
        'mo_ta' => 'sometimes|string',
        'active' => 'sometimes|boolean',
    ];

    // Nếu có upload file ảnh
    if ($request->hasFile('hinh_dai_dien')) {
        $rules['hinh_dai_dien'] = 'image|mimes:jpeg,png,jpg,gif,webp|max:5120';
    }

    $validator = Validator::make($request->all(), $rules, [
        'hinh_dai_dien.image' => 'File phải là ảnh',
        'hinh_dai_dien.mimes' => 'Ảnh phải có định dạng: jpeg, png, jpg, gif, webp',
        'hinh_dai_dien.max' => 'Ảnh không được vượt quá 5MB',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'error' => true,
            'message' => 'Dữ liệu không hợp lệ',
            'details' => $validator->errors(),
        ], 422);
    }

    try {
        // Lấy dữ liệu validated (chỉ lấy những field được gửi lên)
        $data = [];
        
        if ($request->has('ten_doanh_nghiep')) {
            $data['ten_doanh_nghiep'] = $request->input('ten_doanh_nghiep');
        }
        
        if ($request->has('dia_chi')) {
            $data['dia_chi'] = $request->input('dia_chi');
        }
        
        if ($request->has('mo_ta')) {
            $data['mo_ta'] = $request->input('mo_ta');
        }
        
        if ($request->has('active')) {
            $data['active'] = filter_var($request->input('active'), FILTER_VALIDATE_BOOLEAN);
        }
        
        // Nếu có upload ảnh mới
        if ($request->hasFile('hinh_dai_dien')) {
            // Cấu hình Cloudinary
            Configuration::instance([
                'cloud' => [
                    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                    'api_key'    => env('CLOUDINARY_API_KEY'),
                    'api_secret' => env('CLOUDINARY_API_SECRET'),
                ],
                'url' => [
                    'secure' => true,
                ],
            ]);

            // Upload ảnh mới lên Cloudinary
            $uploadApi = new UploadApi();
            $uploaded = $uploadApi->upload($request->file('hinh_dai_dien')->getRealPath(), [
                'folder' => 'doanh-nghiep',
                'resource_type' => 'image',
            ]);

            $data['hinh_dai_dien'] = $uploaded['secure_url'] ?? null;
        }

        // Cập nhật dữ liệu
        $doanhNghiep->update($data);
        $doanhNghiep->refresh();

        return response()->json([
            'error' => false,
            'message' => 'Cập nhật doanh nghiệp thành công',
            'data' => $doanhNghiep,
        ], 200);
    } catch (\Exception $e) {
        Log::error('DoanhNghiep capnhatdoanhnghiep error: ' . $e->getMessage());
        return response()->json([
            'error' => true,
            'message' => 'Lỗi khi cập nhật doanh nghiệp',
            'details' => $e->getMessage(),
        ], 500);
    }
    
}
    /**
     * Xóa doanh nghiệp
     */
    public function xoadoanhnghiep($id_doanh_nghiep): JsonResponse
    {
        try {
            $doanhNghiep = DoanhNghiep::find($id_doanh_nghiep);
            
            if (!$doanhNghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không tìm thấy doanh nghiệp',
                ], 404);
            }

            // Kiểm tra xem có cửa hàng nào thuộc doanh nghiệp này không
            //thêm s vào cuaHang
            if ($doanhNghiep->cuaHangs()->count() > 0) {
                return response()->json([
                    'error' => true,
                    'message' => 'Không thể xóa doanh nghiệp vì còn cửa hàng thuộc doanh nghiệp này',
                ], 400);
            }

            $doanhNghiep->delete();

            return response()->json([
                'error' => false,
                'message' => 'Xóa doanh nghiệp thành công',
            ], 200);
        } catch (\Exception $e) {
            Log::error('DoanhNghiep xoadoanhnghiep error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa doanh nghiệp',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
 * Tìm kiếm doanh nghiệp
 */
public function timkiemdoanhnghiep(Request $request): JsonResponse
{
    try {
        $q = trim($request->input('q', ''));
        $perPage = min((int) $request->input('limit', 10), 50);
        $active = $request->input('active'); // Thêm filter active (optional)

        $query = DoanhNghiep::query();

        // Filter theo active nếu có
        if ($active !== null) {
            $query->where('active', filter_var($active, FILTER_VALIDATE_BOOLEAN));
        }

        // Tìm kiếm theo từ khóa (dùng where callback để tránh lỗi logic với orWhere)
        if ($q !== '') {
            $query->where(function($subQuery) use ($q) {
                $subQuery->whereRaw('LOWER(ten_doanh_nghiep) LIKE ?', ['%' . strtolower($q) . '%'])
                ->orWhereRaw('LOWER(dia_chi) LIKE ?', ['%' . strtolower($q) . '%'])
                ->orWhereRaw('LOWER(mo_ta) LIKE ?', ['%' . strtolower($q) . '%']);
            });
        }

        $paginator = $query->orderByDesc('id_doanh_nghiep')->paginate($perPage);

        // Format lại response cho đồng nhất với các API khác
        $items = $paginator->getCollection()->map(function ($item) {
            return [
                'id_doanh_nghiep' => $item->id_doanh_nghiep,
                'ten_doanh_nghiep' => $item->ten_doanh_nghiep,
                'dia_chi' => $item->dia_chi,
                'hinh_dai_dien' => $item->hinh_dai_dien,
                'mo_ta' => $item->mo_ta,
                'active' => (bool) $item->active,
                'created_at' => $item->created_at,
                'updated_at' => $item->updated_at,
            ];
        });

        return response()->json([
            'error' => false,
            'message' => 'Tìm kiếm doanh nghiệp thành công',
            'data' => [
                'current_page' => $paginator->currentPage(),
                'data' => $items,
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
            ],
        ], 200);
    } catch (\Exception $e) {
        Log::error('DoanhNghiep timkiemdoanhnghiep error: ' . $e->getMessage());
        return response()->json([
            'error' => true,
            'message' => 'Lỗi khi tìm kiếm doanh nghiệp',
            'details' => $e->getMessage(),
        ], 500);
    }
}
}










