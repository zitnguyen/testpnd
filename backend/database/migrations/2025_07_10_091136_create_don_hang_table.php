<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('don_hang', function (Blueprint $table) {
            $table->id('id_don_hang');
            $table->foreignId('id_ban_an')->references('id_ban_an')->on('ban_an')->onDelete('cascade');
            $table->foreignId('id_cua_hang')->references('id_cua_hang')->on('cua_hang')->onDelete('cascade');
            $table->decimal('tong_tien', 10, 2)->default(0);
            $table->decimal('phi_dich_vu', 10, 2)->default(0);
            $table->decimal('vat', 10, 2)->default(0);
            $table->enum('trang_thai_don_hang', ['pending', 'processing', 'completed', 'cancelled'])->default('pending');
            $table->enum('trang_thai_thanh_toan', ['unpaid', 'paid', 'refunded'])->default('unpaid');
            $table->decimal('tien_thua', 10, 2)->default(0)->after('tong_tien');
            $table->decimal('so_tien_nhan', 10, 2)->nullable()->after('tien_thua');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('don_hang');
    }
};
