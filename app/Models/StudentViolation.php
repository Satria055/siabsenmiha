<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentViolation extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'points' => 'integer',
        'date' => 'date'
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    // Relasi ke Pelapor (Guru Mapel/Piket/BK)
    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    // Relasi ke Validator (Wali Kelas/Admin)
    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validator_id');
    }

    // Helper untuk URL Foto Bukti
    public function getEvidenceUrlAttribute()
    {
        return $this->evidence_photo ? asset('storage/' . $this->evidence_photo) : null;
    }
}