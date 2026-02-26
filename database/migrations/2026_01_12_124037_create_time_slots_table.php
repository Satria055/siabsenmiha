<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('time_slots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            
            $table->string('name'); // Contoh: "Jam Ke-1", "Istirahat", "Sholat"
            $table->time('start_time'); // 07:00
            $table->time('end_time');   // 07:40
            $table->boolean('is_break')->default(false); // Penanda jam istirahat (tidak ada mapel)
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('time_slots');
    }
};