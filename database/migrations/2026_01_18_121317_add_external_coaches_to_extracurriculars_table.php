<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('extracurriculars', function (Blueprint $table) {
            // Kolom untuk menyimpan array nama pelatih luar. Contoh: ["Coach Budi", "Sensei Andi"]
            $table->json('external_coaches')->nullable()->after('description');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::table('extracurriculars', function (Blueprint $table) {
            $table->dropColumn('external_coaches');
        });
    }
};
