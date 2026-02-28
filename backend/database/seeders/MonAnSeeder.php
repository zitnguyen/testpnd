<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MonAnSeeder extends Seeder
{
    public function run()
    {
        // Thêm cửa hàng mới (bỏ qua nếu id_cua_hang = 1 đã tồn tại)
        DB::table('cua_hang')->insertOrIgnore([
            'id_cua_hang' => 1,
            'ten_cua_hang' => 'Cửa hàng 1',
            'dia_chi' => '123 Đường ABC',
        ]);

        // Thêm cửa hàng mới với ID tự tăng
        $cuaHangId = DB::table('cua_hang')->insertGetId([
            'ten_cua_hang' => 'Cửa hàng 2',
            'dia_chi' => '456 Đường XYZ',
        ]);

        // Thêm danh mục mới (bỏ qua nếu id_danh_muc = 1 đã tồn tại)
        DB::table('danh_muc')->insertOrIgnore([
            'id_danh_muc' => 1,
            'ten_danh_muc' => 'Món chính',
            'ngay_tao' => now(),
            'ngay_cap_nhat' => now(),
            'id_cua_hang' => 1,
        ]);

        // Thêm danh mục mới với ID tự tăng
        $danhMucId = DB::table('danh_muc')->insertGetId([
            'ten_danh_muc' => 'Món phụ',
            'ngay_tao' => now(),
            'ngay_cap_nhat' => now(),
            'id_cua_hang' => $cuaHangId,
        ]);

        // Thêm món ăn mới (bỏ qua nếu id_mon_an = 1 đã tồn tại)
        DB::table('mon_an')->insertOrIgnore([
            'id_mon_an' => 1,
            'id_danh_muc' => 1,
            'ten_mon_an' => 'Cơm tấm',
            'gia' => 50000,
            'kha_dung' => true,
            'ngay_tao' => now(),
            'ngay_cap_nhat' => now(),
            'id_cua_hang' => 1,
        ]);

        // Thêm món ăn mới với ID tự tăng
        DB::table('mon_an')->insert([
            'id_danh_muc' => $danhMucId,
            'ten_mon_an' => 'Gỏi cuốn',
            'gia' => 30000,
            'kha_dung' => true,
            'ngay_tao' => now(),
            'ngay_cap_nhat' => now(),
            'id_cua_hang' => $cuaHangId,
        ]);

        // Thêm món ăn khác
        DB::table('mon_an')->insert([
            'id_danh_muc' => $danhMucId,
            'ten_mon_an' => 'Bánh xèo',
            'gia' => 40000,
            'kha_dung' => true,
            'ngay_tao' => now(),
            'ngay_cap_nhat' => now(),
            'id_cua_hang' => $cuaHangId,
        ]);
    }
}