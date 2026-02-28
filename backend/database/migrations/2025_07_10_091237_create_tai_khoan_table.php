<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tai_khoan', function (Blueprint $table) {
            $table->id('id_tai_khoan');
            $table->string('ho_ten');
            $table->integer('sdt')->unique();
            $table->string('email')->nullable();
            $table->string('mat_khau');
            $table->date('ngay_tao');
            $table->foreignId('id_cua_hang')->references('id_cua_hang')->on('cua_hang')->onDelete('cascade');
            $table->foreignId('id_vai_tro')->references('id_vai_tro')->on('vai_tro')->onDelete('cascade');
            $table->boolean('hien_thi');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tai_khoan');
    }
};