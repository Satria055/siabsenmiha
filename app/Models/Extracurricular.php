<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Extracurricular extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'name',
        'code',
        'description',
        'logo',
        'is_active',
        'external_coaches'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'external_coaches' => 'array', // <--- Auto-convert JSON ke Array
    ];

    // Relasi ke Sekolah
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    // Relasi ke Pembina (User: Guru/Staff)
    public function coaches(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'extracurricular_coach')
                    ->withPivot('role_name')
                    ->withTimestamps();
    }

    // Relasi ke Anggota (Siswa) - INI YANG MEMBUAT LINTAS KELAS BISA TERJADI
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'extracurricular_student')
                    ->withPivot('joined_at')
                    ->withTimestamps();
    }

    // Relasi ke Jadwal Latihan
    public function schedules(): HasMany
    {
        return $this->hasMany(ExtracurricularSchedule::class);
    }
}