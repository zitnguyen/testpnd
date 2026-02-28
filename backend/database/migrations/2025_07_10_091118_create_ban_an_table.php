<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ban_an', function (Blueprint $table) {
            $table->id('id_ban_an');
            $table->string('ten_ban', 255)->notNull();
            $table->string('url_ma_qr', 255)->nullable();
            $table->integer('suc_chua')->unsigned()->default(0);
            $table->enum('trang_thai', ['Trống', 'Đang sử dụng'])->default('Trống');
            $table->foreignId('id_cua_hang')->references('id_cua_hang')->on('cua_hang')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ban_an');
    }
};