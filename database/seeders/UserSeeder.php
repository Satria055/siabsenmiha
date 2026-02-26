<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // 1. ADMIN YAYASAN (Pusat Data)
        // Mengelola seluruh data lembaga [cite: 16]
        User::create([
            'name' => 'Administrator Yayasan',
            'username' => 'admin.yayasan',
            'email' => 'admin@yayasan.com',
            'password' => Hash::make('password'),
            'role' => 'yayasan',
            'school_id' => 1, // ID 1 adalah Yayasan Mabadi'ul Ihsan
            'nipy' => '100001',
        ]);

        // 2. ADMIN SEKOLAH (Contoh: SMP Plus Cordova - ID 2)
        // Mengelola data internal SMP [cite: 5]
        User::create([
            'name' => 'Admin SMP Cordova',
            'username' => 'admin.smp',
            'email' => 'admin@smpcordova.sch.id',
            'password' => Hash::make('password'),
            'role' => 'admin_sekolah',
            'school_id' => 2,
            'nipy' => '200001',
        ]);

        // 3. GURU (Contoh: Guru SMP)
        // Melakukan absensi dan jurnal mengajar [cite: 23]
        User::create([
            'name' => 'Budi Santoso, S.Pd',
            'username' => 'guru.budi',
            'email' => 'budi@smpcordova.sch.id',
            'password' => Hash::make('password'),
            'role' => 'guru',
            'school_id' => 2,
            'nipy' => '200002',
        ]);

        // 4. SISWA (Contoh: Siswa SMP)
        // Absensi gerbang dan cek jadwal [cite: 30]
        User::create([
            'name' => 'Ahmad Santri',
            'username' => 'siswa.ahmad',
            'email' => 'ahmad@smpcordova.sch.id',
            'password' => Hash::make('password'),
            'role' => 'siswa',
            'school_id' => 2,
            'nis' => '5001',
        ]);
        
        // Opsional: Generate 10 siswa acak tambahan untuk SMP
        User::factory()->count(10)->create([
            'role' => 'siswa',
            'school_id' => 2,
        ]);
    }
}