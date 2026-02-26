<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabel Master Jam Kerja
        Schema::create('work_shifts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            
            $table->string('name'); // Contoh: "Guru Reguler", "Satpam Shift 1"
            $table->time('start_time'); // Jam Masuk (07:00)
            $table->time('end_time');   // Jam Pulang (14:00)
            
            // Validasi Absensi
            // allowed_min: Jam paling pagi boleh absen (misal 06:00, absen jam 05:00 ditolak)
            $table->time('allowed_min')->default('06:00'); 
            // late_threshold: Batas toleransi (misal 07:15, lewat ini dianggap telat)
            $table->time('late_threshold')->nullable(); 
            
            $table->timestamps();
        });

        // 2. Tambahkan Relasi ke Tabel Users
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('work_shift_id')
                  ->nullable()
                  ->after('school_id')
                  ->constrained('work_shifts')
                  ->nullOnDelete(); // Jika shift dihapus, user jadi null (tidak error)
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['work_shift_id']);
            $table->dropColumn('work_shift_id');
        });
        Schema::dropIfExists('work_shifts');
    }
};