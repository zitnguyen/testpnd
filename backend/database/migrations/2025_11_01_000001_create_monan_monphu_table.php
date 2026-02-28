<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('monan_monphu')) {
            Schema::create('monan_monphu', function (Blueprint $table) {
                $table->bigIncrements('id_monan_monphu');
                $table->unsignedBigInteger('id_mon_an');
                $table->unsignedBigInteger('id_mon_phu');
                $table->boolean('active')->default(true);
                $table->timestamps();

                // Indexes
                $table->index(['id_mon_an']);
                $table->index(['id_mon_phu']);

                // Foreign keys (use cascade to maintain integrity)
                $table->foreign('id_mon_an')
                    ->references('id_mon_an')->on('mon_an')
                    ->onDelete('cascade');
                $table->foreign('id_mon_phu')
                    ->references('id_mon_phu')->on('mon_phu')
                    ->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('monan_monphu');
    }
};
