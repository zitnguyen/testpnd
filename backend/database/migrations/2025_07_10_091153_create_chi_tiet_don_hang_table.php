<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chi_tiet_don_hang', function (Blueprint $table) {
            $table->id('id_chi_tiet_don');
            $table->foreignId('id_don_hang')->references('id_don_hang')->on('don_hang')->onDelete('cascade');
            $table->foreignId('id_mon_an')->references('id_mon_an')->on('mon_an')->onDelete('cascade');
            $table->integer('so_luong')->unsigned();
            $table->string('ghi_chu', 255)->nullable();
            $table->enum('trang_thai_che_bien', ['pending', 'prepared', 'served','cancelled'])->default('pending');
            $table->date('thoi_gian_phuc_vu')->nullable(); // Cho phép null để linh hoạt
            $table->decimal('gia', 10, 0)->nullable(); // Thêm cột gia
            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('chi_tiet_don_hang');
    }
};