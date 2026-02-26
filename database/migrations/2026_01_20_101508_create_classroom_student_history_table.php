<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('classroom_student', function (Blueprint $table) {
            $table->id();
            
            // Relasi ke Siswa
            $table->foreignId('student_id')
                  ->constrained('students')
                  ->onDelete('cascade');
            
            // Relasi ke Kelas
            $table->foreignId('classroom_id')
                  ->constrained('classrooms')
                  ->onDelete('cascade');
            
            // Relasi ke Tahun Ajaran (PENTING: Snapshot waktu)
            $table->foreignId('academic_year_id')
                  ->constrained('academic_years')
                  ->onDelete('cascade');
            
            // Status di kelas tersebut (misal: Promoted/Naik, Retained/Tinggal Kelas)
            $table->enum('status', ['promoted', 'retained', 'transferred'])->default('promoted');
            
            $table->timestamps();
            
            // Mencegah duplikasi data siswa di kelas yang sama pada tahun yang sama
            $table->unique(['student_id', 'classroom_id', 'academic_year_id'], 'student_class_year_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('classroom_student');
    }
};