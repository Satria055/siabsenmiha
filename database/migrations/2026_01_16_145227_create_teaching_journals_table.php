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
        Schema::create('teaching_journals', function (Blueprint $table) {
            $table->id();
            // Konteks Kelas
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained();
            $table->foreignId('classroom_id')->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users'); // Guru yang mengajar
            $table->foreignId('subject_id')->constrained(); // Mata Pelajaran
            
            // Waktu
            $table->date('date');
            $table->time('start_time'); // Jam mulai pelajaran
            $table->time('end_time');   // Jam selesai
            
            // Konten Jurnal
            $table->string('topic');    // Materi pembahasan
            $table->text('notes')->nullable(); // Catatan kejadian di kelas
            $table->text('homework')->nullable(); // PR
            
            // Tanda tangan digital (Validasi Kepala Sekolah - Roadmap next)
            $table->boolean('is_approved')->default(false);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teaching_journals');
    }
};
