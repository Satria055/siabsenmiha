<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            // Cek dulu apakah kolom belum ada, baru tambahkan
            if (!Schema::hasColumn('schools', 'start_time')) {
                $table->time('start_time')->default('07:00:00')->after('address'); 
            }
            
            if (!Schema::hasColumn('schools', 'end_time')) {
                $table->time('end_time')->default('14:00:00')->after('start_time'); 
            }
            
            if (!Schema::hasColumn('schools', 'late_tolerance_minutes')) {
                $table->integer('late_tolerance_minutes')->default(15)->after('end_time'); 
            }
            
            // Tambahan untuk lat/long/radius jika belum ada
            if (!Schema::hasColumn('schools', 'latitude')) {
                $table->string('latitude')->nullable()->after('address');
            }
            if (!Schema::hasColumn('schools', 'longitude')) {
                $table->string('longitude')->nullable()->after('latitude');
            }
            if (!Schema::hasColumn('schools', 'radius_meters')) {
                $table->integer('radius_meters')->default(50)->after('longitude');
            }
        });
    }

    public function down(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            // Hapus kolom hanya jika ada
            $columnsToDrop = [];
            
            if (Schema::hasColumn('schools', 'start_time')) $columnsToDrop[] = 'start_time';
            if (Schema::hasColumn('schools', 'end_time')) $columnsToDrop[] = 'end_time';
            if (Schema::hasColumn('schools', 'late_tolerance_minutes')) $columnsToDrop[] = 'late_tolerance_minutes';
            if (Schema::hasColumn('schools', 'latitude')) $columnsToDrop[] = 'latitude';
            if (Schema::hasColumn('schools', 'longitude')) $columnsToDrop[] = 'longitude';
            if (Schema::hasColumn('schools', 'radius_meters')) $columnsToDrop[] = 'radius_meters';

            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};