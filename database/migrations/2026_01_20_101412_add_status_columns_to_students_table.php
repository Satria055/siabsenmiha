<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Status siswa: 'active' (default), 'graduated' (alumni), 'moved' (pindah), 'dropped_out' (DO)
            $table->enum('status', ['active', 'graduated', 'moved', 'dropped_out'])
                  ->default('active')
                  ->after('classroom_id'); // Letakkan setelah classroom_id
            
            // Mencatat tahun kelulusan (hanya terisi jika status = graduated)
            $table->year('graduated_year')->nullable()->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['status', 'graduated_year']);
        });
    }
};