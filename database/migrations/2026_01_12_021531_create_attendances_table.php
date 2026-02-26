<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            
            // --- PERBAIKAN: TAMBAHKAN KOLOM SCHOOL_ID ---
            $table->foreignId('school_id')->constrained()->cascadeOnDelete(); 
            // --------------------------------------------

            // Menyimpan ID shift saat absen (snapshot)
            $table->foreignId('work_shift_id')->nullable()->constrained()->nullOnDelete();
            
            $table->date('date'); // Tanggal Absen
            
            // --- DATA MASUK ---
            $table->time('check_in_time');
            $table->string('status_in', 50); // 'tepat_waktu', 'terlambat'
            $table->integer('late_minutes')->default(0); 
            $table->string('photo_in')->nullable(); 
            $table->double('lat_in')->nullable();
            $table->double('long_in')->nullable();
            
            // --- DATA PULANG ---
            $table->time('check_out_time')->nullable();
            $table->string('photo_out')->nullable();
            $table->double('lat_out')->nullable();
            $table->double('long_out')->nullable();
            
            $table->string('note')->nullable(); // Catatan tambahan
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};