<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_year_id',
        'user_id', 
        'school_id',        // Untuk referensi sekolah saat absen
        'work_shift_id',    // Menyimpan shift apa yang dipakai hari itu
        'date', 
        
        // --- DATA MASUK ---
        'check_in_time', 
        'status_in',        // 'tepat_waktu', 'terlambat'
        'late_minutes',     // Jumlah menit keterlambatan
        'photo_in',         // Path foto masuk
        'lat_in',           // Koordinat masuk
        'long_in',
        
        // --- DATA PULANG ---
        'check_out_time', 
        'photo_out',        // Path foto pulang
        'lat_out',          // Koordinat pulang
        'long_out',
        
        'note' // Opsional jika ada catatan
    ];

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function user() 
    { 
        return $this->belongsTo(User::class); 
    }

    public function school() 
    { 
        return $this->belongsTo(School::class); 
    }

    public function workShift()
    {
        return $this->belongsTo(WorkShift::class);
    }
}