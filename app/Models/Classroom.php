<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Classroom extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_year_id',
        'school_id',
        'teacher_id',
        'name',
        'grade_level'
    ];

    // Relasi ke Sekolah
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    // Relasi ke Wali Kelas (Guru)
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    // Relasi ke Tahun Ajaran (Baru)
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    // Relasi Siswa AKTIF saat ini (Query Cepat)
    public function students(): HasMany
    {
        return $this->hasMany(Student::class)->where('status', 'active');
    }
    /**
     * Relasi Siswa Historis.
     * Mengambil semua siswa yang PERNAH ada di kelas ini (berdasarkan pivot).
     */
    public function historyStudents()
    {
        return $this->belongsToMany(Student::class, 'classroom_student')
                    ->withPivot('academic_year_id', 'status')
                    ->withTimestamps();
    }
}