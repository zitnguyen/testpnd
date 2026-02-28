<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nhat_ky_hoat_dong', function (Blueprint $table) {
            $table->id('id_nhat_ky');
            $table->foreignId('id_tai_khoan')->references('id_tai_khoan')->on('tai_khoan')->onDelete('cascade');
            $table->string('hanh_dong');
            $table->string('chi_tiet');
            $table->date('ngay_tao');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nhat_ky_hoat_dong');
    }
};