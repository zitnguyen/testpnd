<?php

namespace App\Http\Controllers;

use App\Models\DonHang;              // <-- THÊM
use App\Models\ChiTietDonHang;  

use App\Models\BanAn;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Illuminate\Support\Facades\Storage;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class BanAnController extends Controller
{
    public function index(Request $request)
    {
        try {
            $perPage = $request->get('perPage', 10);
            $search = $request->get('search', '');
            $status = $request->get('status', '');

            $query = BanAn::query();
            if ($search) {
                $query->where('ten_ban', 'like', '%' . $search . '%');
            }
            if ($status) {
                $query->where('trang_thai', $status);
            }

            $tables = $query->orderBy('id_ban_an', 'desc')->paginate($perPage);

            // Bổ sung thông tin đơn hàng chưa thanh toán cho từng bàn trong danh sách
            $tables->getCollection()->transform(function ($table) {
                $donHang = DonHang::with('chiTietDonHangs')
                    ->where('id_ban_an', $table->id_ban_an)
                    ->where(function ($q) {
                        $q->where('trang_thai_thanh_toan', 'unpaid')
                          ->orWhere('trang_thai_thanh_toan', 'Chưa thanh toán')
                          ->orWhere('trang_thai_thanh_toan', 'chua_thanh_toan')
                          ->orWhere('trang_thai_thanh_toan', '')
                          ->orWhereNull('trang_thai_thanh_toan');
                    })
                    ->latest('created_at')
                    ->first();

                $orderCount = $donHang?->chiTietDonHangs?->sum('so_luong') ?? 0;
                $orderTotal = $donHang
                    ? $donHang->chiTietDonHangs->sum(function ($r) {
                        return ((int) ($r->so_luong ?? 0)) * (float) ($r->gia ?? 0);
                    })
                    : 0;

                $hasOrder = $orderCount > 0 || $orderTotal > 0;

                return [
                    'id_ban_an'    => $table->id_ban_an,
                    'id_cua_hang'  => $table->id_cua_hang,
                    'ten_ban'      => $table->ten_ban,
                    'url_ma_qr'    => $table->url_ma_qr,
                    'suc_chua'     => $table->suc_chua,
                    'trang_thai'   => $hasOrder ? 'đang sử dụng' : 'trống',
                    'active'       => $table->active,
                    'created_at'   => $table->created_at,
                    'updated_at'   => $table->updated_at,
                    // Thông tin đơn hàng chưa thanh toán (nếu có)
                    'current_order_id' => $donHang?->id_don_hang,
                    'order_count'      => $orderCount,
                    'order_total'      => $orderTotal,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách bàn ăn',
                'data' => $tables,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    public function getDonHangTheoBan(Request $request)
{
    try {
        $tables = \App\Models\BanAn::orderBy('id_ban_an')->get();

        $tablesWithOrders = $tables->map(function ($table) {
            $donHang = DonHang::with('chiTietDonHangs')   // <-- bỏ select giới hạn cột, dùng đúng tên relation
                ->where('id_ban_an', $table->id_ban_an)
                ->where(function ($q) {
                    $q->where('trang_thai_thanh_toan', 'unpaid')
                      ->orWhere('trang_thai_thanh_toan', 'Chưa thanh toán')
                      ->orWhere('trang_thai_thanh_toan', 'chua_thanh_toan')
                      ->orWhere('trang_thai_thanh_toan', '')
                      ->orWhereNull('trang_thai_thanh_toan');
                })
                ->latest('created_at')
                ->first();

            $orderCount = $donHang?->chiTietDonHangs?->sum('so_luong') ?? 0;
            $orderTotal = $donHang
                ? $donHang->chiTietDonHangs?->sum(fn($r) => ((int) ($r->so_luong ?? 0)) * (float) ($r->gia ?? 0)) ?? 0
                : 0;

            $hasOrder = $orderCount > 0 || $orderTotal > 0;

            return [
                'id_ban_an'   => $table->id_ban_an,
                'ten_ban'     => $table->ten_ban,
                'suc_chua'    => $table->suc_chua,
                'trang_thai'  => $hasOrder ? 'đang sử dụng' : 'trống',
                'has_order'   => $hasOrder,
                'order_count' => $orderCount,
                'order_total' => $orderTotal,
                // thêm id đơn hàng hiện tại (chưa thanh toán nếu có)
                'current_order_id' => $donHang?->id_don_hang,
                'id_cua_hang' => $table->id_cua_hang,
                'created_at'  => $table->created_at,
                'updated_at'  => $table->updated_at,
            ];
        });

        return response()->json([
            'error'   => false,
            'message' => 'Danh sách bàn với thông tin đơn hàng',
            'data'    => $tablesWithOrders,
        ], 200);
    } catch (\Throwable $e) {
        return response()->json([
            'error'   => true,
            'message' => 'Lỗi khi lấy danh sách bàn',
            'details' => $e->getMessage(),
        ], 500);
    }
}
 
    public function store(Request $request)
    {
        Log::info('👉 [store] Yêu cầu tạo bàn ăn', ['input' => $request->all()]);

        $validator = Validator::make($request->all(), [
            'ten_ban' => 'required|string|max:255|unique:ban_an,ten_ban,NULL,id_ban_an',
            'suc_chua' => 'required|integer|min:1',
            'trang_thai' => 'required|string',
            'url_ma_qr'  => 'nullable|url',
        ], [


            'ten_ban.max' => 'Tên bàn tối đa 255 ký tự',
            'url_ma_qr.url' => 'URL mã qr phải là 1 đường dẫn',
            'suc_chua.min' => 'Sức chứa ít nhất là 1',
            'ten_ban.required' => 'Tên bàn là bắt buộc',
            'ten_ban.unique' => 'Tên bàn đã tồn tại',
            'suc_chua.required' => 'Sức chứa là bắt buộc',
            'trang_thai.required' => 'Trạng thái là bắt buộc',

        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $request->only(['ten_ban', 'suc_chua', 'trang_thai', 'id_cua_hang']);
            $data['ngay_tao'] = now();
            $data['ngay_cap_nhat'] = now();
            $data['url_ma_qr'] = ''; 

            $banAn = BanAn::create($data);
            $base  = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
            $query = http_build_query([
                'id_cua_hang' => $banAn->id_cua_hang,
                'id_ban'      => $banAn->id_ban_an,
            ], '', '&', PHP_QUERY_RFC3986);

            $deeplink = "{$base}/khachhang/mon-an?{$query}";

          
            $svgContent = QrCode::format('svg')
                ->size(300)->margin(2)->errorCorrection('H')
                ->generate($deeplink);

            $tempPath = storage_path("app/temp_qr_{$banAn->id_ban_an}.svg");
            file_put_contents($tempPath, $svgContent);


            
            $cloudinary = new \Cloudinary\Cloudinary([
                'cloud' => [
                    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                    'api_key' => env('CLOUDINARY_API_KEY'),
                    'api_secret' => env('CLOUDINARY_API_SECRET'),
                ],
            ]);

            $uploadResponse = $cloudinary->uploadApi()->upload($tempPath, [
                'folder' => 'qrcodes',                
                'use_filename' => true,              
                'unique_filename' => false,          
                'public_id' => 'ban_' . $banAn->id_ban_an, 
                'resource_type' => 'image',           
            ]);


            if (isset($uploadResponse['secure_url'])) {
                $banAn->url_ma_qr = $uploadResponse['secure_url'];
                $banAn->save();
            }

            
            unlink($tempPath);

            Log::info('📝 [store] Đã lưu bàn ăn với QR', ['ban_an' => $banAn->toArray()]);

            return response()->json([
                'error' => false,
                'message' => 'Tạo bàn ăn thành công',
                'data' => $banAn,
            ], 201);
        } catch (\Exception $e) {
            Log::error('❌ [store] Lỗi tạo bàn ăn', ['exception' => $e]);
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }



   
    public function show(string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn',
            ], 404);
        }

        return response()->json([
            'error' => false,
            'message' => 'Chi tiết bàn ăn',
            'data' => $banAn,
        ], 200);
    }


    
    public function update(Request $request, string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn cần cập nhật',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'ten_ban' => 'sometimes|string|max:255|unique:ban_an,ten_ban,' . $banAn->id_ban_an . ',id_ban_an',
            'url_ma_qr' => 'sometimes|url|max:255',
            'suc_chua' => 'sometimes|integer|min:1',
            'trang_thai' => 'sometimes|string',
        ], [
            'ten_ban.max' => 'Tên bàn tối đa 255 ký tự',


            'ten_ban.unique' => 'Tên bàn đã tồn tại, vui lòng chọn tên khác',
            'url_ma_qr.url' => 'URL mã QR phải là một đường dẫn hợp lệ',

            'suc_chua.min' => 'Sức chứa ít nhất là 1'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $validated = $validator->validated();
            $validated['ngay_cap_nhat'] = now();
            $banAn->update($validated);


            return response()->json([
                'error' => false,
                'message' => 'Cập nhật bàn ăn thành công',
                'data' => $banAn,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

   
    public function destroy(string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn cần xóa',
            ], 404);
        }

        try {
            $banAn->delete();

            return response()->json([
                'error' => false,
                'message' => 'Xóa bàn ăn thành công',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi ẩn bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

 
    public function search(Request $request)
    {
        try {
            $keyword = $request->get('keyword');
            $perPage = $request->get('perPage', 10);

            if (!$keyword) {
                return response()->json([
                    'error' => true,
                    'message' => 'Vui lòng nhập từ khóa tìm kiếm',
                ], 400);
            }

            $tables = BanAn::query()
                ->where(function ($query) use ($keyword) {
                    $query->where('ten_ban', 'LIKE', "%{$keyword}%")
                        ->orWhere('suc_chua', 'LIKE', "%{$keyword}%")
                        ->orWhere('trang_thai', 'LIKE', "%{$keyword}%");
                })
                ->orderBy('id_ban_an', 'asc')
                ->paginate($perPage);

            return response()->json([
                'error' => false,
                'message' => 'Kết quả tìm kiếm bàn ăn',
                'data' => $tables,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tìm kiếm bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

   
    public function laydanhsachbanan(Request $request)
    {
        return $this->index($request);
    }

    public function taoban(Request $request)
    {
        return $this->store($request);
    }

    public function laybanantheoid($id)
    {
        return $this->show($id);
    }

    public function capnhatbanan(Request $request, $id)
    {
        return $this->update($request, $id);
    }

    public function xoabanan($id)
    {
        return $this->destroy($id);
    }

    public function timkiembanan(Request $request)
    {
        return $this->search($request);
    }

    public function laydonhangtheoban(Request $request)
    {
        return $this->getDonHangTheoBan($request);
    }
}
