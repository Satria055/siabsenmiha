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
        Schema::create('teaching_journal_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teaching_journal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            
            // Status di Jam Pelajaran Ini
            // H=Hadir, S=Sakit, I=Izin, A=Alpha, D=Dispensasi, B=Bolos
            $table->char('status', 1)->default('H'); 
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teaching_journal_details');
    }
};
