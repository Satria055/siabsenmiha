<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentAttendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'classroom_id',
        'student_id',
        'academic_year_id',
        'date',
        'status',
        'check_in_time',
        'check_out_time',
        'notes',
        'photo_in',
        'photo_out'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
    
    public function classroom()
    {
        return $this->belongsTo(Classroom::class);
    }

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }
}