<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('school_id')->constrained()->cascadeOnDelete();
            
            $table->date('date'); // Tanggal Izin
            
            // Jenis Izin: Sakit (S), Izin (I), Cuti (C)
            $table->enum('type', ['sakit', 'izin', 'cuti']); 
            
            $table->text('reason'); // Alasan lengkap
            $table->string('proof_file')->nullable(); // Foto Surat Dokter / Bukti lain
            
            // Status Persetujuan: Menunggu, Disetujui, Ditolak
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            
            $table->text('admin_note')->nullable(); // Catatan admin jika ditolak/acc
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permissions');
    }
};