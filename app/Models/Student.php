<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;
use App\Models\Document;
use App\Models\User;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'classroom_id',
        'status',
        'graduated_year',
        'name',
        'nis',
        'nisn',
        'qr_code',
        'gender',
        'phone',
        'parent_phone',
        'address',
        'photo'
    ];

    // =========================================================================
    // ACCESSORS (LOGIC FORMAT NO HP)
    // =========================================================================

    /**
     * Mendapatkan nomor WA yang valid (628xxx).
     * Prioritas: No Ortu -> No Siswa.
     */
    public function getWhatsappTargetAttribute()
    {
        // Ambil nomor hp (Prioritaskan orang tua)
        $number = $this->parent_phone ?? $this->phone;

        if (empty($number)) return null;

        // Bersihkan karakter aneh (spasi, strip, dll) hanya sisakan angka
        $number = preg_replace('/[^0-9]/', '', $number);

        // Ubah 08... menjadi 628...
        if (substr($number, 0, 2) === '08') {
            $number = '62' . substr($number, 1);
        }

        return $number;
    }

    // =========================================================================
    // RELATIONSHIPS
    // =========================================================================

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }
    
    public function documents(): MorphMany
    {
        return $this->morphMany(Document::class, 'documentable');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(StudentAttendance::class);
    }

    public function extracurriculars(): BelongsToMany
    {
        return $this->belongsToMany(Extracurricular::class, 'extracurricular_student')
                    ->withPivot('joined_at')
                    ->withTimestamps();
    }

    public function historyClassrooms(): BelongsToMany
    {
        return $this->belongsToMany(Classroom::class, 'classroom_student')
                    ->withPivot('academic_year_id', 'status')
                    ->withTimestamps();
    }

    // =========================================================================
    // SCOPES
    // =========================================================================

    public function scopeAccessibleBy(Builder $query, User $actor): Builder
    {
        if ($actor->role === 'yayasan') {
            return $query;
        }
        
        $allowedSchoolIds = collect([$actor->school_id]);

        if ($actor->relationLoaded('schools')) {
            $guestSchoolIds = $actor->schools->pluck('id');
        } else {
            $guestSchoolIds = $actor->schools()->pluck('schools.id');
        }

        $allowedSchoolIds = $allowedSchoolIds->merge($guestSchoolIds);

        return $query->whereIn('school_id', $allowedSchoolIds->unique());
    }
    // =========================================================================
    // RELASI MODUL WALI KELAS & BK
    // =========================================================================

    public function classOrganizations(): HasMany
    {
        return $this->hasMany(ClassOrganization::class);
    }

    public function picketSchedules(): HasMany
    {
        return $this->hasMany(ClassPicketSchedule::class);
    }

    public function violations(): HasMany
    {
        return $this->hasMany(StudentViolation::class);
    }

    public function counselingSessions(): HasMany
    {
        return $this->hasMany(CounselingSession::class);
    }

    /**
     * Helper: Hitung Total Poin Pelanggaran Siswa (Hanya yang status approved)
     */
    public function getTotalViolationPointsAttribute()
    {
        return $this->violations()
            ->where('status', 'approved')
            ->with('violationType')
            ->get()
            ->sum(function($violation) {
                return $violation->violationType->points ?? 0;
            });
    }
}