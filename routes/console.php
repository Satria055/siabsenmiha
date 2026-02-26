<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// --- ROBOT REKAP ABSENSI ---
// Jalan setiap hari jam 23:00 (11 Malam)
// Robot ini akan menghitung H/S/I/A/T hari itu dan menyimpannya ke tabel summary
Schedule::command('attendance:recalculate')->dailyAt('23:00');