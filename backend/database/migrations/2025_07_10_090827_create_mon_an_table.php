<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mon_an', function (Blueprint $table) {
            $table->id('id_mon_an');
            $table->foreignId('id_danh_muc')->references('id_danh_muc')->on('danh_muc')->onDelete('cascade');
            $table->string('ten_mon_an');
            $table->string('mo_ta')->nullable();
            $table->decimal('gia', 10, 0);
            $table->string('url_hinh')->nullable();
            $table->boolean('kha_dung');
            $table->date('ngay_tao');
            $table->date('ngay_cap_nhat');
            $table->foreignId('id_cua_hang')->references('id_cua_hang')->on('cua_hang')->onDelete('cascade');
            $table->tinyInteger('hienthi')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mon_an');
    }
};