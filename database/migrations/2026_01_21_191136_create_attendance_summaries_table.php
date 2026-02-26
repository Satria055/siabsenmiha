<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance_summaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained()->cascadeOnDelete();
            
            // Polymorphic: Bisa untuk User (Guru) atau Student (Siswa)
            // Akan membuat kolom: summariable_id dan summariable_type
            $table->morphs('summariable'); 

            $table->date('date');
            $table->string('status', 10); // H, S, I, A, T, C (Cuti), L (Libur)
            
            // Data tambahan untuk performa report
            $table->integer('late_minutes')->default(0); 
            $table->time('check_in')->nullable();
            $table->time('check_out')->nullable();

            $table->timestamps();

            // Indexing agar query range tanggal super cepat
            $table->index(['school_id', 'date']);
            $table->index(['summariable_type', 'summariable_id', 'date']);
            
            // Mencegah duplikasi data rekap di hari yang sama
            $table->unique(['summariable_type', 'summariable_id', 'date'], 'summary_unique_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_summaries');
    }
};