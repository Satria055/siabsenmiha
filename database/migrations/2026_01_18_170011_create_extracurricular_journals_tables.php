<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Header Jurnal Ekskul
        Schema::create('extracurricular_journals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->time('start_time');
            $table->time('end_time');
            $table->text('activity');
            $table->text('notes')->nullable();
            $table->string('location')->nullable();
            $table->string('photo')->nullable();
            $table->timestamps();
        });

        // 2. Detail Absensi Siswa per Jurnal
        Schema::create('extracurricular_journal_details', function (Blueprint $table) {
            $table->id();

            // --- PERBAIKAN: Definisi Manual agar Nama Constraint Pendek ---
            
            // 1. Buat kolomnya dulu (unsignedBigInteger)
            $table->unsignedBigInteger('extracurricular_journal_id');
            
            // 2. Definisikan Foreign Key dengan nama custom pendek ('fk_ej_id')
            $table->foreign('extracurricular_journal_id', 'fk_ej_id')
                  ->references('id')
                  ->on('extracurricular_journals')
                  ->onDelete('cascade');

            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->enum('status', ['H', 'S', 'I', 'A'])->default('H');
            $table->string('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('extracurricular_journal_details');
        Schema::dropIfExists('extracurricular_journals');
    }
};