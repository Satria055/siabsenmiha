<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CounselingSession extends Model
{
    protected $guarded = ['id'];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function counselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counselor_id');
    }
    
    // Opsional: Jika konseling ini membahas pelanggaran tertentu
    public function violation(): BelongsTo
    {
        return $this->belongsTo(StudentViolation::class, 'student_violation_id');
    }
}