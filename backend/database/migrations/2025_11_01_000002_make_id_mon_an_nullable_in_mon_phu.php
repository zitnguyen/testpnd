<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('mon_phu') && Schema::hasColumn('mon_phu', 'id_mon_an')) {
            Schema::table('mon_phu', function (Blueprint $table) {
                $table->unsignedBigInteger('id_mon_an')->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('mon_phu') && Schema::hasColumn('mon_phu', 'id_mon_an')) {
            Schema::table('mon_phu', function (Blueprint $table) {
                $table->unsignedBigInteger('id_mon_an')->nullable(false)->change();
            });
        }
    }
};
