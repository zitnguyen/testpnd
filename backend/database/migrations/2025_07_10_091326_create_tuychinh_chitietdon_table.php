<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tuychinh_chitietdon', function (Blueprint $table) {
            $table->id('id_tuychon_chitietdon');
            $table->foreignId('id_chi_tiet_don')->references('id_chi_tiet_don')->on('chi_tiet_don_hang')->onDelete('cascade');
            $table->foreignId('id_tuy_chon')->references('id_tuy_chon')->on('tuy_chon_mon')->onDelete('cascade');
            $table->integer('so_luong');
            $table->timestamps();
        }); 
    }

    public function down(): void
    {
        Schema::dropIfExists('tuychinh_chitietdon');
    }
};