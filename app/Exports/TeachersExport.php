<?php

namespace App\Exports;

use App\Models\User;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;

class TeachersExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize
{
    protected $schoolId;

    public function __construct($schoolId = null)
    {
        $this->schoolId = $schoolId;
    }

    public function query()
    {
        // Ambil user dengan role pegawai saja
        $query = User::query()
            ->with('school')
            ->whereIn('role', ['guru', 'staff', 'admin_sekolah']);

        if ($this->schoolId) {
            $query->where('school_id', $this->schoolId);
        }

        return $query;
    }

    public function map($user): array
    {
        return [
            $user->name,
            $user->nipy,
            $user->username,
            $user->email,
            strtoupper($user->role),
            $user->school ? $user->school->name : '-',
        ];
    }

    public function headings(): array
    {
        return [
            'Nama Lengkap', 
            'NIPY', 
            'Username', 
            'Email', 
            'Jabatan (Role)', 
            'Unit Sekolah'
        ];
    }
}