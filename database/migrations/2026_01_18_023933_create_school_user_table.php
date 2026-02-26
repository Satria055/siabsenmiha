<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabel Pivot untuk Relasi Many-to-Many (Guru <-> Banyak Sekolah)
        Schema::create('school_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            
            // Opsional: Jika jabatan guru beda-beda tiap sekolah (Misal: Guru di SD, Wakur di SMP)
            $table->string('role_in_school')->nullable(); 
            
            $table->timestamps();
            
            // Mencegah duplikasi data (User A tidak boleh double di Sekolah B)
            $table->unique(['user_id', 'school_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_user');
    }
};