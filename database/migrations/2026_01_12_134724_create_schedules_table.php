<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            
            // Relasi Utama
            $table->foreignId('classroom_id')->constrained()->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete(); // Guru
            $table->foreignId('time_slot_id')->constrained()->cascadeOnDelete(); // Jam Ke-X
            
            // Hari (senin, selasa, rabu, kamis, jumat, sabtu, minggu)
            $table->enum('day', ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu']);
            
            $table->timestamps();

            // Mencegah Duplikasi:
            // 1. Satu Guru tidak bisa mengajar di dua kelas pada jam & hari yang sama
            // 2. Satu Kelas tidak bisa ada dua pelajaran pada jam & hari yang sama
            // Kita bisa handle validasi ini di Controller atau Unique Constraint di sini (Opsional tapi disarankan)
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};