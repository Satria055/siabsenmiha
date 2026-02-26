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
        Schema::table('teaching_journals', function (Blueprint $table) {
            // Cek dulu biar tidak error jika kolom sudah ada
            if (!Schema::hasColumn('teaching_journals', 'user_id')) {
                // Tambahkan kolom user_id (Relasi ke tabel users)
                $table->foreignId('user_id')
                      ->after('id') // Taruh setelah kolom ID agar rapi
                      ->constrained('users')
                      ->onDelete('cascade');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teaching_journals', function (Blueprint $table) {
            if (Schema::hasColumn('teaching_journals', 'user_id')) {
                $table->dropForeign(['user_id']);
                $table->dropColumn('user_id');
            }
        });
    }
};