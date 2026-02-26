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
        Schema::table('students', function (Blueprint $table) {
            // Menambahkan kolom QR Code setelah NISN
            // Kita buat index agar pencarian scan sangat cepat
            $table->string('qr_code')->nullable()->unique()->after('nisn')->index();
            
            // Kolom nomor WA Ortu untuk notifikasi (Opsional, persiapan fitur WA)
            $table->string('parent_phone')->nullable()->after('phone');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['qr_code', 'parent_phone']);
        });
    }
};
