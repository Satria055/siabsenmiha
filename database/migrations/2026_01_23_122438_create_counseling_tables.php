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
        // 1. Master Data Jenis Pelanggaran (Tata Tertib)
        Schema::create('violation_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade'); // Tiap sekolah bisa beda aturan
            
            $table->string('name'); // Contoh: "Terlambat", "Merokok", "Atribut Tidak Lengkap"
            $table->integer('points')->default(0); // Contoh: 5, 20, 100
            $table->string('category')->default('ringan'); // 'ringan', 'sedang', 'berat'
            
            $table->timestamps();
        });

        // 2. Transaksi Pelanggaran Siswa
        Schema::create('student_violations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            $table->foreignId('academic_year_id')->constrained()->onDelete('cascade');
            
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            $table->foreignId('violation_type_id')->constrained()->onDelete('cascade');
            
            // Pelapor (Bisa Guru Mapel, Satpam, atau Wali Kelas)
            $table->foreignId('reporter_id')->constrained('users')->onDelete('cascade');
            
            $table->date('date'); // Tanggal kejadian
            $table->time('time')->nullable(); // Jam kejadian
            $table->text('note')->nullable(); // Kronologi singkat
            $table->string('evidence_photo')->nullable(); // Foto bukti (Opsional)
            
            // Status Validasi oleh Guru BK
            // 'pending' = Baru lapor, poin belum masuk
            // 'approved' = Valid, poin masuk ke siswa
            // 'rejected' = Tidak terbukti / laporan palsu
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            
            // Validator (Guru BK yang menyetujui)
            $table->foreignId('validator_id')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
        });

        // 3. Tindak Lanjut / Sesi Konseling
        Schema::create('counseling_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained()->onDelete('cascade');
            $table->foreignId('academic_year_id')->constrained()->onDelete('cascade');
            
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            
            // Konselor (Guru BK)
            $table->foreignId('counselor_id')->constrained('users')->onDelete('cascade');
            
            // Opsional: Konseling ini terkait pelanggaran spesifik yg mana?
            $table->foreignId('student_violation_id')->nullable()->constrained()->onDelete('set null');
            
            $table->date('date');
            $table->text('problem_summary')->nullable(); // Inti masalah
            $table->text('solution_plan')->nullable(); // Rencana penyelesaian
            
            // Hasil: 'Dalam Pantauan', 'Selesai', 'Panggil Orang Tua', 'Skorsing'
            $table->string('follow_up_action')->nullable(); 
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('counseling_sessions');
        Schema::dropIfExists('student_violations');
        Schema::dropIfExists('violation_types');
    }
};