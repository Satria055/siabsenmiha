<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_violations', function (Blueprint $table) {
            // 1. Hapus relasi ke violation_types (karena beralih ke input manual)
            // Pastikan foreign key ada sebelum drop, gunakan try-catch atau cek schema jika ragu, 
            // tapi standard-nya seperti ini:
            $table->dropForeign(['violation_type_id']); 
            $table->dropColumn('violation_type_id');

            // 2. Tambah kolom baru
            $table->string('violation_name')->after('student_id'); // Nama pelanggaran manual
            $table->enum('category', ['ringan', 'sedang', 'berat', 'prestasi'])->after('violation_name'); 
            $table->integer('points')->default(0)->after('category'); // Bisa positif (prestasi) atau negatif (pelanggaran)
        });
    }

    public function down(): void
    {
        Schema::table('student_violations', function (Blueprint $table) {
            // Rollback (perlu sesuaikan dengan id violation_types yang ada jika ingin data kembali)
            $table->foreignId('violation_type_id')->nullable()->constrained()->onDelete('cascade');
            $table->dropColumn(['violation_name', 'category', 'points']);
        });
    }
};