<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name', 'username', 'email', 'password',
        'school_id', 'work_shift_id', 'role',
        'nipy', 'nis', 'photo'
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // --- RELATIONSHIPS ---

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function schools(): BelongsToMany
    {
        return $this->belongsToMany(School::class, 'school_user');
    }

    public function workShift(): BelongsTo
    {
        return $this->belongsTo(WorkShift::class);
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'subject_user');
    }

    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function permissions(): HasMany
    {
        return $this->hasMany(Permission::class);
    }
    
    public function coachedExtracurriculars(): BelongsToMany
    {
        return $this->belongsToMany(Extracurricular::class, 'extracurricular_coach')
                    ->withPivot('role_name')
                    ->withTimestamps();
    }

    // --- SCOPES & HELPERS (New Logic Center) ---

    /**
     * Scope: Filter query user berdasarkan hak akses actor (login user).
     * Menggantikan logika if-else panjang di Controller.
     */
    public function scopeAccessibleBy(Builder $query, User $actor): Builder
    {
        // 1. Yayasan: Bisa lihat semua
        if ($actor->role === 'yayasan') {
            return $query;
        }

        // 2. Admin/Guru: Hanya lihat user di Homebase-nya ATAU Tamu di sekolahnya
        return $query->where(function ($q) use ($actor) {
            $q->where('school_id', $actor->school_id)
              ->orWhereHas('schools', function ($sq) use ($actor) {
                  $sq->where('school_id', $actor->school_id);
              });
        });
    }

    /**
     * Helper: Cek apakah user punya akses ke sekolah tertentu (Homebase / Tamu).
     */
    public function canAccessSchool($schoolId): bool
    {
        // Yayasan bypass
        if ($this->role === 'yayasan') return true;
        
        // Cek Homebase
        if ($this->school_id == $schoolId) return true;

        // Cek Sekolah Tamu (Pastikan eager load 'schools' di controller untuk performa)
        return $this->schools->contains('id', $schoolId);
    }
    // =========================================================================
    // RELASI MODUL BK (BIMBINGAN KONSELING)
    // =========================================================================

    // Guru sebagai Pelapor Pelanggaran
    public function reportedViolations(): HasMany
    {
        return $this->hasMany(StudentViolation::class, 'reporter_id');
    }

    // Guru BK/Admin sebagai Validator Laporan
    public function validatedViolations(): HasMany
    {
        return $this->hasMany(StudentViolation::class, 'validator_id');
    }

    // Guru BK sebagai Konselor
    public function counselingSessions(): HasMany
    {
        return $this->hasMany(CounselingSession::class, 'counselor_id');
    }
}