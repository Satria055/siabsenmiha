<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teaching_journals', function (Blueprint $table) {
            // Relasi ke TimeSlot (Menggantikan input manual jam)
            $table->foreignId('time_slot_id')->nullable()->after('subject_id')->constrained()->nullOnDelete();
            
            // Kolom Foto Bukti Kelas
            $table->string('classroom_photo')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('teaching_journals', function (Blueprint $table) {
            $table->dropForeign(['time_slot_id']);
            $table->dropColumn(['time_slot_id', 'classroom_photo']);
        });
    }
};