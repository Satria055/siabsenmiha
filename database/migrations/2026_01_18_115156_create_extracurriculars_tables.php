<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabel Master Ekstrakurikuler
        Schema::create('extracurriculars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            $table->string('name'); // Contoh: Pramuka, Basket
            $table->string('code')->nullable(); // Contoh: PRAM, BSKT
            $table->text('description')->nullable();
            $table->string('logo')->nullable(); // Foto/Logo Ekskul
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Tabel Pivot: Pembina Ekskul (Bisa Guru / Staff)
        Schema::create('extracurricular_coach', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // User yang jadi pembina
            $table->string('role_name')->default('Pembina'); // Bisa 'Pelatih Kepala', 'Asisten', dll
            $table->timestamps();
            
            // Mencegah duplikasi pembina di ekskul yang sama
            $table->unique(['extracurricular_id', 'user_id']);
        });

        // 3. Tabel Pivot: Anggota Ekskul (Siswa)
        Schema::create('extracurricular_student', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained()->onDelete('cascade');
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->date('joined_at')->nullable(); // Tanggal gabung
            $table->timestamps();

            // Mencegah siswa double entry di ekskul yang sama
            $table->unique(['extracurricular_id', 'student_id']);
        });

        // 4. Tabel Jadwal Ekskul (Berbeda dengan Jadwal Pelajaran)
        Schema::create('extracurricular_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained()->onDelete('cascade');
            $table->enum('day', ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu']);
            $table->time('start_time'); // Jam Mulai (e.g. 15:00)
            $table->time('end_time');   // Jam Selesai (e.g. 17:00)
            $table->string('location')->nullable(); // Lapangan A, Aula, dll
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('extracurricular_schedules');
        Schema::dropIfExists('extracurricular_student');
        Schema::dropIfExists('extracurricular_coach');
        Schema::dropIfExists('extracurriculars');
    }
};