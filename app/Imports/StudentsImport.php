<?php

namespace App\Imports;

use App\Models\Student;
use App\Models\Classroom;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class StudentsImport implements ToModel, WithHeadingRow
{
    protected $schoolId;

    // School ID dikirim dari Controller (Aman dari manipulasi user)
    public function __construct($schoolId)
    {
        $this->schoolId = $schoolId;
    }

    public function model(array $row)
    {
        // Validasi minimal: Jika baris kosong atau nama/nisn tidak ada, lewati
        if (!isset($row['nama_lengkap']) || !isset($row['nisn'])) {
            return null;
        }

        // 1. Cari Classroom ID (Membatasi pencarian hanya di sekolah ID ini)
        $classroom = null;
        if (isset($row['nama_kelas'])) {
            $classroom = Classroom::where('school_id', $this->schoolId)
                ->where('name', $row['nama_kelas'])
                ->first();
        }

        // 2. Generate QR Code String Unik
        $qrString = 'SCH' . $this->schoolId . '-' . $row['nisn'] . '-' . Str::upper(Str::random(4));

        // 3. Normalisasi Gender
        $gender = 'L';
        if (isset($row['jenis_kelamin_lp'])) {
            $gender = strtoupper($row['jenis_kelamin_lp']);
        } elseif (isset($row['lp'])) {
            $gender = strtoupper($row['lp']);
        }

        return new Student([
            'school_id'    => $this->schoolId, // ID Sekolah dipaksa dari konstruktor
            'classroom_id' => $classroom ? $classroom->id : null,
            'name'         => $row['nama_lengkap'],
            'nisn'         => $row['nisn'],
            'nis'          => $row['nis_lokal'] ?? null,
            'gender'       => $gender,
            'phone'        => $row['no_hp'] ?? null,
            
            // [FIX] Mapping No HP Orang Tua (Penting untuk Notifikasi WA)
            'parent_phone' => $row['no_hp_ortu'] ?? $row['no_hp_wali'] ?? null,
            
            'address'      => $row['alamat'] ?? null,
            'qr_code'      => $qrString, 
        ]);
    }
}