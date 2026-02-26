<?php

namespace App\Imports;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;

class TeachersImport implements ToModel, WithHeadingRow, WithValidation
{
    protected $schoolId;

    public function __construct($schoolId)
    {
        $this->schoolId = $schoolId;
    }

    public function model(array $row)
    {
        // Tentukan Role (Default ke Guru jika kosong/salah)
        $roleInput = isset($row['jabatan_role']) ? strtolower($row['jabatan_role']) : 'guru';
        $validRoles = ['guru', 'staff', 'admin_sekolah'];
        $role = in_array($roleInput, $validRoles) ? $roleInput : 'guru';

        return new User([
            'school_id' => $this->schoolId,
            'name'      => $row['nama_lengkap'],
            'nipy'      => $row['nipy'] ?? null,
            'username'  => $row['username'],
            'email'     => $row['email'],
            'role'      => $role,
            'password'  => Hash::make('12345678'), // Password Default
        ]);
    }

    public function rules(): array
    {
        return [
            'nama_lengkap' => 'required',
            'username' => 'required|unique:users,username',
            'email' => 'required|email|unique:users,email',
        ];
    }
}