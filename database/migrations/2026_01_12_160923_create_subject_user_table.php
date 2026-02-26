<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subject_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();    // ID Guru
            $table->foreignId('subject_id')->constrained()->cascadeOnDelete(); // ID Mapel
            $table->timestamps();
            
            // Mencegah duplikasi (Guru A tidak bisa di-assign Mapel B dua kali)
            $table->unique(['user_id', 'subject_id']); 
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subject_user');
    }
};