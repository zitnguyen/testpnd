<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up()
    {
        Schema::create('danh_muc', function (Blueprint $table) {
            $table->id('id_danh_muc');
            $table->string('ten_danh_muc', 255)->notNull();
            $table->string('mo_ta', 255)->nullable();
            $table->date('ngay_tao')->notNull();
            $table->date('ngay_cap_nhat')->notNull();
            $table->foreignId('id_cua_hang')->references('id_cua_hang')->on('cua_hang')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('danh_muc');
    }
};