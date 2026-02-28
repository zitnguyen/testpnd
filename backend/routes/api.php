<?php
use App\Http\Controllers\DonHangController;
use App\Http\Controllers\NhatKyHoatDongController;
use App\Http\Controllers\ThongKeController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\MonAnController;
use App\Http\Controllers\DanhMucController;

use App\Http\Controllers\QrCodeController;
use App\Http\Controllers\TienThoiNhoController;
use App\Http\Controllers\BanAnController;
use App\Http\Controllers\ChiTietDonHangController;
use App\Http\Controllers\NhanVienController;
use App\Http\Controllers\DoanhNghiepController;
use App\Http\Controllers\CuaHangController;
use App\Http\Controllers\MonPhuController; // mon phu

use Illuminate\Http\Request;
use App\Http\Controllers\Ctaikhoan;
use Illuminate\Support\Facades\Auth;

Route::get('/test-route', function () {
    return response()->json(['status' => 'api.php loaded OK']);
});

// Đăng Nhập
Route::get('/dangnhap', [Ctaikhoan::class, 'hienthidangnhap'])->name('dangnhap');
Route::post('/post-dang-nhap', [Ctaikhoan::class, 'xulydangnhap'])->name('post-dang-nhap');
Route::get('/get-kiem-tra-dang-nhap', [Ctaikhoan::class, 'kiemtradangnhap']);
Route::post('/post-dang-xuat-don-gian', [Ctaikhoan::class, 'dangxuatdongian']);
Route::post('/post-doi-mat-khau', [Ctaikhoan::class, 'doimatkhau']);

/** --------- Giỏ hàng / Đặt hàng / Đơn hàng --------- */
Route::get('/get-gio-hang/{id_ban_an}',                                   [MonAnController::class, 'gioHang']);
Route::post('/post-dat-hang',                                             [DonHangController::class, 'dathangmoi']);
Route::get('/get-trang-thai-mon-an/{id_don_hang}',                        [DonHangController::class, 'laytrangthaimonantrongdonhang']);
Route::put('/put-mon-an-cap-nhat-trang-thai/{id}',                        [MonAnController::class, 'capnhattrangthaimonan']);
Route::get('/get-danh-sach-don-hang-cua-hang/{id}',                       [DonHangController::class, 'danhsachdonhang']);
Route::get('/get-don-hang-theo-ban/{id_ban_an}',                          [DonHangController::class, 'laydonhangchuathanhtoantheoban']);
Route::get('/get-don-hang/{id_don_hang}',                                 [DonHangController::class, 'laychitietdonhangtheoid']);
Route::put('/put-don-hang-cap-nhat-thanh-toan/{id_don_hang}',             [DonHangController::class, 'capnhattrangthaithanhtoan']);
Route::put('/put-don-hang-cap-nhat-trang-thai/{id_don_hang}',             [DonHangController::class, 'capnhattrangthaidonhang']);
Route::put('/put-don-hang-cap-nhat-items/{id_don_hang}',                  [DonHangController::class, 'capnhatdonhang']);
Route::get('/get-don-hang-chua-thanh-toan',                               [DonHangController::class, 'laydonhangchuathanhtoantheobanvacuahang']);
Route::post('/post-chuyen-ban',                                            [DonHangController::class, 'chuyenBan']);

/** ------------------------ Danh mục ------------------------ */
Route::get('/get-danh-muc-tim-kiem',                 [DanhMucController::class, 'timkiemdanhmuc']);
Route::get('/get-danh-muc',                          [DanhMucController::class, 'laydanhsachdanhmuc']);
Route::post('/post-danh-muc',                        [DanhMucController::class, 'taodanhmuc']);
Route::get('/get-danh-muc/{id}',                     [DanhMucController::class, 'laydanhmuctheoid']);
Route::put('/put-danh-muc/{id}',                     [DanhMucController::class, 'capnhatdanhmuc']);
Route::delete('/delete-danh-muc/{id}',               [DanhMucController::class, 'xoadanhmuc']);
Route::get('/get-danh-muc-theo-doanh-nghiep/{id_doanh_nghiep}', [DanhMucController::class, 'laydanhmuctheodoanhnghiep']);


// BanAn
Route::get('/get-ban-an-tim-kiem',                   [BanAnController::class, 'search']);
Route::get('/get-ban-an-lay-danh-sach',              [BanAnController::class, 'laydanhsachbanan']);
Route::post('/post-ban-an-tao',                      [BanAnController::class, 'taoban']);
Route::get('/get-ban-an-chi-tiet/{id}',              [BanAnController::class, 'laybanantheoid']);
Route::put('/put-ban-an-cap-nhat/{id}',              [BanAnController::class, 'capnhatbanan']);
Route::delete('/delete-ban-an/{id}',                 [BanAnController::class, 'xoabanan']);
Route::get('/get-ban-an-tim-kiem-vn',                [BanAnController::class, 'timkiembanan']);
Route::get('/get-don-hang-theo-ban',                 [BanAnController::class, 'laydonhangtheoban']);

/** ------------------------ Món phụ / Tùy chọn ------------------------ */
Route::get('/get-mon-phu',                           [MonPhuController::class, 'laydanhsachmonphu']);
Route::post('/post-mon-phu',                         [MonPhuController::class, 'taomonphu']);
Route::get('/get-mon-phu-chi-tiet/{id_mon_phu}',     [MonPhuController::class, 'laychitietmonphu']);
Route::put('/put-mon-phu-cap-nhat/{id_mon_phu}',     [MonPhuController::class, 'capnhatmonphu']);
Route::delete('/delete-mon-phu/{id_mon_phu}',        [MonPhuController::class, 'xoamonphu']);

/** ------------------------ QR Code ------------------------ */
Route::get('/get-tao-qr', [QrCodeController::class, 'taoQRCode']);
Route::post('/post-tao-qr-thanh-toan', [QrCodeController::class, 'taoQRCodeThanhToan']);
Route::get('/get-ngan-hang-ho-tro', [QrCodeController::class, 'layDanhSachNganHang']);

Route::get('/get-tao-qr-vn', [QrCodeController::class, 'taoqrcode']);
Route::post('/post-tao-qr-thanh-toan-vn', [QrCodeController::class, 'taoqrcodethanhtoan']);


/** ------------------------ Nhân viên / Staff ------------------------ */
Route::get('/get-nhan-vien-tim-kiem',                        [NhanVienController::class, 'timkiemnhanvien']);
Route::get('/get-staff-theo-id/{id}',                        [NhanVienController::class, 'laynhanvientheoid']);
Route::get('/get-staff',                                     [NhanVienController::class, 'laytatcanhanvien']);
Route::post('/post-staff-tao-nhan-vien-moi',                 [NhanVienController::class, 'taonhanvien']);
Route::get('/get-staff-loc',                                 [NhanVienController::class, 'locnhanvien']);
Route::delete('/delete-staff/{id}',                          [NhanVienController::class, 'xoanhanvien']);
Route::patch('/patch-khoi-phuc-nhan-su/{id}',                 [NhanVienController::class, 'khoiphuсnhanvien']);
Route::patch('/patch-staff-cap-nhat-trang-thai/{id}',        [NhanVienController::class, 'capnhattrangthai']);
Route::put('/put-staff/{id}',                                [NhanVienController::class, 'capnhatnhanvien']);
Route::put('/put-staff-doi-mat-khau/{id}',                   [NhanVienController::class, 'doimatkhaunhanvien']);

// // Cửa hàng / Vai trò
// Route::get('/cua-hang', function () {
//     return response()->json(App\Models\CuaHang::all());
// });
// Route::get('/cua-hang/{id}', function ($id) {
//     $store = App\Models\CuaHang::find($id);
//     if (!$store) {
//         return response()->json(['message' => 'Store not found'], 404);
//     }
//     return response()->json($store);
// });
// Route::get('/vai-tro', function () {
//     return response()->json(App\Models\VaiTro::all());
// });

/** ------------------------ Cửa hàng ------------------------ */
Route::get('/get-cua-hang',                                    [CuaHangController::class, 'laydanhsachcuahang']);
Route::get('/get-cua-hang-chi-tiet/{id_cua_hang}',           [CuaHangController::class, 'laychitietcuahang']);
Route::post('/post-cua-hang',                                 [CuaHangController::class, 'taocuahang']);
Route::put('/put-cua-hang-cap-nhat/{id_cua_hang}',           [CuaHangController::class, 'capnhatcuahang']);
Route::delete('/delete-cua-hang/{id_cua_hang}',              [CuaHangController::class, 'xoacuahang']);
Route::patch('/patch-khoi-phuc-cua-hang/{id_cua_hang}',      [CuaHangController::class, 'khoiphuccuahang']);
Route::get('/get-cua-hang-tim-kiem',                          [CuaHangController::class, 'timkiemcuahang']);
Route::get('/get-cua-hang-theo-doanh-nghiep/{id_doanh_nghiep}', [CuaHangController::class, 'laycuahangtheodoanhnghiep']);
Route::get('/get-danh-muc-cua-hang/{id_cua_hang}', [CuaHangController::class, 'laydanhmuccuahang']);
Route::get('/get-mon-an-cua-hang/{id_cua_hang}', [CuaHangController::class, 'laymonancuahang']);
// Store-menu mapping via TrangThaiMonAn
Route::get('/get-mon-an-cua-hang-theo-trang-thai/{id_cua_hang}', [CuaHangController::class, 'laymonantheotrangthai']);
Route::post('/post-cua-hang-nhan-mon', [CuaHangController::class, 'nhanmon']);
Route::delete('/delete-cua-hang-mon/{id_cua_hang}/{id_mon_an}', [CuaHangController::class, 'xoamonkhoicuahang']);
Route::get('/get-vai-tro', function () {
    return response()->json(App\Models\VaiTro::all());
});

// Route::middleware('session.auth')->get('/admin-page', function (Request $request) {
//     return Auth::user();
// });
// Route::middleware('session.auth')->get('/admin', function () {
//     return response()->json(['message' => 'True']);
// })->name('phanquyen');

/** ------------------------ Nhật ký hoạt động ------------------------ */
Route::get('/get-staff-nhat-ky-loc',     [NhatKyHoatDongController::class, 'locnhatky']);
Route::get('/get-staff-nhat-ky',         [NhatKyHoatDongController::class, 'laytatcanhatky']);

/** ------------------------ Thống kê / Báo cáo ------------------------ */
Route::get('/get-mon-an-tong-so/{id_cua_hang}',          [MonAnController::class, 'tongSoMonAnTheoCuaHang']);
Route::get('/get-don-hang-tong-doanh-thu/{id_cua_hang}', [DonHangController::class, 'tongdoanhthutheocuahang']);
Route::get('/get-don-hang-tong-so/{id_cua_hang}',        [DonHangController::class, 'tongsodonhangtheocuahang']);
Route::get('/get-chi-tiet-don-hang-thinh-hanh',          [ChiTietDonHangController::class, 'laythucdonthinhhanh']);
Route::get('/get-don-hang-doanh-thu-hang-thang',         [DonHangController::class, 'doanhthutheothang']);

Route::prefix('thong-ke')->group(function () {
    Route::get('/get-tong-so-mon-an',        [ThongKeController::class, 'laytongthucdon']);
    Route::get('/get-tong-so-doanh-thu',     [ThongKeController::class, 'laytongdoanhthu']);
    Route::get('/get-tong-so-don-hang',      [ThongKeController::class, 'laytongdonhang']);
    Route::get('/get-tong-so-nhan-vien',     [ThongKeController::class, 'laytongnhanvien']);
    Route::get('/get-mon-an-thinh-hanh',     [ThongKeController::class, 'laythucdonthinhhanh']);
    Route::get('/get-doanh-thu-hang-thang',  [ThongKeController::class, 'laydoanhthutheothang']);
    Route::get('/get-danh-sach-nam',         [ThongKeController::class, 'laydsnamcodonhang']);
});

/** --------- API nhóm NV (MonAn NV / DonHang NV) --------- */
Route::prefix('mon-an-nv')->group(function () {
    Route::get('/get-danh-sach',           [MonAnController::class, 'laydanhsachmonantheocuahang']);
    Route::get('/get-chi-tiet',            [MonAnController::class, 'laymonantheoid']);
    Route::put('/put-cap-nhat-trang-thai', [MonAnController::class, 'capnhattrangthaimon']);
});

Route::prefix('don-hang-nv')->group(function () {
    Route::get('/get-danh-sach',             [DonHangController::class, 'laydanhsachdonhangchuathanhtoan']);
    Route::put('/put-cap-nhat-trang-thai',   [DonHangController::class, 'capnhattrangthainhieuchitietmon']);
});

/** ------------------------ Doanh nghiệp ------------------------ */
Route::get('/get-doanh-nghiep',                              [DoanhNghiepController::class, 'laydanhsachdoanhnghiep']);
Route::get('/get-doanh-nghiep-chi-tiet/{id_doanh_nghiep}',  [DoanhNghiepController::class, 'laychitietdoanhnghiep']);
Route::post('/post-doanh-nghiep',                            [DoanhNghiepController::class, 'taodoanhnghiep']);
Route::put('/put-doanh-nghiep-cap-nhat/{id_doanh_nghiep}',  [DoanhNghiepController::class, 'capnhatdoanhnghiep']);
Route::delete('/delete-doanh-nghiep/{id_doanh_nghiep}',      [DoanhNghiepController::class, 'xoadoanhnghiep']);
Route::get('/get-doanh-nghiep-tim-kiem',                    [DoanhNghiepController::class, 'timkiemdoanhnghiep']);

Route::post('/post-doanh-nghiep-cap-nhat/{id_doanh_nghiep}', [DoanhNghiepController::class, 'capnhatdoanhnghiep']);


/** ------------------------ Middleware demo ------------------------ */
Route::middleware('session.auth')->get('/get-admin-page', function (Request $request) {
    return Auth::user();
});
Route::middleware('session.auth')->get('/get-admin', function () {
    return response()->json(['message' => 'True']);
})->name('phanquyen');

/**-------------------------MÓN ăn -------------------------------- */
Route::get('/get-mon-an',                                    [MonAnController::class, 'laydanhsachmonan']);
Route::get('/get-mon-an-chi-tiet/{id_mon_an}',              [MonAnController::class, 'laychitietmonan']);
Route::get('/get-mon-an-theo-danh-muc/{id_danh_muc}',       [MonAnController::class, 'laymonantheoddanhmuc']);
Route::post('/post-mon-an',                                  [MonAnController::class, 'taomonan']);
Route::put('/put-mon-an-cap-nhat/{id_mon_an}',              [MonAnController::class, 'capnhatmonan']);
Route::delete('/delete-mon-an/{id_mon_an}',                  [MonAnController::class, 'xoamonan']);
Route::get('/get-mon-an-tim-kiem',                          [MonAnController::class, 'timkiemmonan']);

Route::post('/post-mon-an-gan-mon-phu/{id_mon_an}',          [MonAnController::class, 'ganmonphu']);
Route::delete('/delete-mon-an-go-mon-phu/{id_mon_an}/{id_mon_phu}', [MonAnController::class, 'gomonphu']);
Route::post('/post-mon-an-them-mon-phu/{id_mon_an}',         [MonAnController::class, 'themmonphu']);

// Upload hình ảnh
// Route::post('/upload-image', [UploadController::class, 'uploadImage']);
Route::get('/kiem-tra-ket-noi', function () {
    return 'Kết nối thành công!';
});
Route::put('/put-cap-nhat-so-luong/{id}', [DonHangController::class, 'capNhatSoLuongMon']);
Route::delete('/delete-chi-tiet-don-hang/{id}', [DonHangController::class, 'xoaChiTietDonHang']);
// File: routes/api.php (Dán ở dòng cuối cùng)

Route::put('/put-huy-don-hang/{id}', [\App\Http\Controllers\DonHangController::class, 'huyDonHang']);