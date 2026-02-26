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
        Schema::create('student_permissions', function (Blueprint $table) {
            $table->id();
            // Identitas & Konteks
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained(); // Penting untuk filter tahunan
            
            // Data Izin
            $table->date('date')->index();
            $table->enum('type', ['S', 'I']); // S=Sakit, I=Izin (Tidak ada Cuti untuk siswa)
            $table->text('reason');
            $table->string('file_proof')->nullable(); // Foto surat dokter
            
            // Approval Wali Kelas
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->foreignId('approved_by')->nullable()->constrained('users'); // ID Guru Wali Kelas
            $table->timestamp('approved_at')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_permissions');
    }
};
