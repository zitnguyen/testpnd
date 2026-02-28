<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('mon_phu') && !Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
            Schema::table('mon_phu', function (Blueprint $table) {
                // Thêm cột doanh nghiệp cho món phụ để scope theo DN
                $table->unsignedBigInteger('id_doanh_nghiep')->nullable()->after('id_mon_an')->index();
                $table->foreign('id_doanh_nghiep')
                      ->references('id_doanh_nghiep')
                      ->on('doanh_nghiep')
                      ->onDelete('restrict');
            });

            // Backfill: nội suy DN từ quan hệ MonAn -> DanhMuc nếu có
            try {
                DB::statement(
                    "UPDATE mon_phu mp\n" .
                    "JOIN mon_an ma ON mp.id_mon_an = ma.id_mon_an\n" .
                    "JOIN danh_muc dm ON ma.id_danh_muc = dm.id_danh_muc\n" .
                    "SET mp.id_doanh_nghiep = dm.id_doanh_nghiep\n" .
                    "WHERE mp.id_mon_an IS NOT NULL AND mp.id_doanh_nghiep IS NULL"
                );
            } catch (\Throwable $t) {
                // Nếu schema khác, bỏ qua backfill
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('mon_phu') && Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
            Schema::table('mon_phu', function (Blueprint $table) {
                try {
                    $table->dropForeign(['id_doanh_nghiep']);
                } catch (\Throwable $t) {
                    // ignore if fk name differs or doesn't exist
                }
                $table->dropColumn('id_doanh_nghiep');
            });
        }
    }
};
