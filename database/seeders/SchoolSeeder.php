<?php

namespace Database\Seeders;

use App\Models\School;
use Illuminate\Database\Seeder;

class SchoolSeeder extends Seeder
{
    public function run(): void
    {
        $schools = [
            ['name' => "Yayasan Mabadi'ul Ihsan", 'level' => 'yayasan', 'slug' => 'yayasan'],
            ['name' => 'SMP Plus Cordova', 'level' => 'smp', 'slug' => 'smp-cordova'],
            ['name' => "MTs Mabadi'ul Ihsan", 'level' => 'smp', 'slug' => 'mts-mi'],
            ['name' => 'SMA Plus Cordova', 'level' => 'sma', 'slug' => 'sma-cordova'],
            ['name' => 'SMK Cordova', 'level' => 'smk', 'slug' => 'smk-cordova'],
            ['name' => "MA Mabadi'ul Ihsan", 'level' => 'sma', 'slug' => 'ma-mi'],
            ['name' => 'Madrasah Diniyah', 'level' => 'md', 'slug' => 'madin'],
        ];

        foreach ($schools as $school) {
            School::create($school);
        }
    }
}