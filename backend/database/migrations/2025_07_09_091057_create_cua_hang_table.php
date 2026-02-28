<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cua_hang', function (Blueprint $table) {
            $table->id('id_cua_hang');
            $table->string('ten_cua_hang');
            $table->string('dia_chi');
            $table->string('hinh_dai_dien')->nullable();
            $table->string('mo_ta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cua_hang');
    }
};