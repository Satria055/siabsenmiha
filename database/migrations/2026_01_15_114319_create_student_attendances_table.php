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
        Schema::create('student_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained()->cascadeOnDelete();
            
            $table->date('date')->index();
            
            // Waktu Scan
            $table->time('check_in_time')->nullable();
            $table->time('check_out_time')->nullable();
            
            // Status: H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alpha
            $table->char('status', 1)->default('A')->index(); 
            
            $table->timestamps();

            // Mencegah duplikasi data absensi per siswa per hari
            $table->unique(['student_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_attendances');
    }
};
