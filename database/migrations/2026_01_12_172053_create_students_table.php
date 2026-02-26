<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            // classroom_id bisa NULL jika siswa baru belum dibagi kelas
            $table->foreignId('classroom_id')->nullable()->constrained()->nullOnDelete();
            
            $table->string('name');
            $table->string('nis')->nullable();  // Nomor Induk Lokal
            $table->string('nisn')->unique();   // Nomor Induk Nasional (Wajib Unik)
            $table->enum('gender', ['L', 'P']); // Laki-laki / Perempuan
            $table->string('phone')->nullable(); // No HP Siswa/Wali (Penting untuk notifikasi WA nanti)
            $table->text('address')->nullable();
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};