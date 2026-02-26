<?php

namespace App\Exports;

use App\Models\Student;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class StudentsExport implements FromQuery, WithHeadings, WithMapping
{
    protected $schoolId;
    protected $classroomId;

    public function __construct($schoolId, $classroomId = null)
    {
        $this->schoolId = $schoolId;
        $this->classroomId = $classroomId;
    }

    public function query()
    {
        $query = Student::query()->with('classroom');

        // Filter Sekolah Wajib (Security)
        if ($this->schoolId) {
            $query->where('school_id', $this->schoolId);
        }
        
        // Filter Kelas Opsional
        if ($this->classroomId) {
            $query->where('classroom_id', $this->classroomId);
        }

        return $query;
    }

    public function map($student): array
    {
        return [
            $student->name,
            $student->nisn,
            $student->nis,
            $student->classroom ? $student->classroom->name : '-',
            $student->gender,
            $student->phone,
            $student->parent_phone,
            $student->address,
        ];
    }

    public function headings(): array
    {
        return [
            'Nama Lengkap', 
            'NISN', 
            'NIS Lokal', 
            'Nama Kelas', 
            'L/P', 
            'No HP Siswa', 
            'No HP Ortu (WA)',
            'Alamat'
        ];
    }
}