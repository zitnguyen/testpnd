<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tuy_chon_mon', function (Blueprint $table) {
            $table->id('id_tuy_chon');
            $table->foreignId('id_mon_an')->references('id_mon_an')->on('mon_an')->onDelete('cascade');
            // $table->foreignId('id_mon_an_phu')->references('id_mon_an_phu')->on('mon_an')->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tuy_chon_mon');
    }
};