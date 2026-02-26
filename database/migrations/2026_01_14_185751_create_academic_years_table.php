<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Tabel Master Tahun Ajaran
        Schema::create('academic_years', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Contoh: "2025/2026"
            $table->enum('semester', ['ganjil', 'genap']); 
            $table->boolean('is_active')->default(false); // Penanda Aktif
            $table->timestamps();
        });

        // 2. Update Tabel Kelas (Agar Kelas terikat Tahun Ajaran)
        Schema::table('classrooms', function (Blueprint $table) {
            // Hapus kolom string lama jika ada, ganti dengan relasi
            // $table->dropColumn('academic_year'); 
            $table->foreignId('academic_year_id')->nullable()->constrained()->onDelete('cascade');
        });

        // 3. Update Tabel Absensi (Agar Absensi terikat Tahun Ajaran saat itu)
        Schema::table('attendances', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->constrained()->onDelete('cascade');
        });
        
        // 4. Update Tabel Siswa (Opsional tapi disarankan untuk histori)
        // Agar kita tahu siswa ini diterima/masuk di tahun berapa
        Schema::table('students', function (Blueprint $table) {
            $table->foreignId('academic_year_id')->nullable()->comment('Tahun masuk/terdaftar')->constrained();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('academic_years');
    }
};
