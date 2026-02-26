<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('classrooms', function (Blueprint $table) {
            $table->id();
            // Relasi ke Sekolah (Wajib)
            $table->foreignId('school_id')->constrained('schools')->onDelete('cascade');
            
            // Relasi ke Guru / Wali Kelas (Opsional/Nullable)
            $table->foreignId('teacher_id')->nullable()->constrained('users')->onDelete('set null');
            
            $table->string('name'); // Contoh: VII A, 10 IPA 1
            $table->string('grade_level'); // Contoh: 7, 8, 9, 10, 11, 12
            $table->string('academic_year'); // Contoh: 2025/2026
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('classrooms');
    }
};