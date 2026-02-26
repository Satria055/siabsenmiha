<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            // Jam Masuk (Contoh: 07:00:00)
            $table->time('start_time')->default('07:00:00')->after('radius_meters');
            // Toleransi Keterlambatan dalam menit (Contoh: 15 menit)
            $table->integer('late_tolerance_minutes')->default(15)->after('start_time');
            // Jam Pulang (Contoh: 14:00:00)
            $table->time('end_time')->default('14:00:00')->after('late_tolerance_minutes');
        });
    }

    public function down(): void
    {
        Schema::table('schools', function (Blueprint $table) {
            $table->dropColumn(['start_time', 'late_tolerance_minutes', 'end_time']);
        });
    }
};