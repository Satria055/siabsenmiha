<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Student;
use Illuminate\Support\Str;

class GenerateStudentQrCode extends Command
{
    protected $signature = 'student:generate-qr';
    protected $description = 'Generate QR Code untuk siswa yang belum punya';

    public function handle()
    {
        $students = Student::whereNull('qr_code')->get();
        $count = 0;

        $this->info("Ditemukan {$students->count()} siswa tanpa QR Code. Memproses...");

        foreach ($students as $student) {
            // Format QR Unik: SCH[ID_SEKOLAH]-[NISN]-[RANDOM]
            // Contoh: SCH2-1234567890-AB12
            $code = 'SCH' . $student->school_id . '-' . $student->nisn . '-' . Str::upper(Str::random(4));
            
            $student->update(['qr_code' => $code]);
            $count++;
        }

        $this->info("Berhasil generate QR Code untuk {$count} siswa.");
    }
}