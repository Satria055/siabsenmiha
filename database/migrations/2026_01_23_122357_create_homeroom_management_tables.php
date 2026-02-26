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
        // 1. Tabel Struktur Organisasi Kelas
        Schema::create('class_organizations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade'); // Untuk filter per sekolah
            $table->foreignId('academic_year_id')->constrained()->onDelete('cascade'); // Agar histori per tahun tersimpan
            $table->foreignId('classroom_id')->constrained()->onDelete('cascade');
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            
            // Role: 'Ketua Kelas', 'Wakil', 'Sekretaris', 'Bendahara', 'Seksi Keamanan', dll
            $table->string('role'); 
            
            $table->timestamps();
        });

        // 2. Tabel Jadwal Piket Kebersihan
        Schema::create('class_picket_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            $table->foreignId('academic_year_id')->constrained()->onDelete('cascade');
            $table->foreignId('classroom_id')->constrained()->onDelete('cascade');
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            
            // Hari: 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'
            $table->string('day'); 
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('class_picket_schedules');
        Schema::dropIfExists('class_organizations');
    }
};