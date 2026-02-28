<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('thanh_toan', function (Blueprint $table) {
            $table->id('id_thanh_toan');
            $table->foreignId('id_don_hang')->references('id_don_hang')->on('don_hang')->onDelete('cascade');
            $table->decimal('so_tien', 10, 0);
            $table->string('phuong_thuc_thanh_toan');
            $table->string('url_ma_qr');
            $table->date('ngay_tao');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('thanh_toan');
    }
};