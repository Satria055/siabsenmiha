<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'level',
        'address',
        'logo',
        'latitude', 'longitude', 'radius_meters',
        // [PENTING] Kolom Aturan Jam
        'start_time', 
        'end_time', 
        'late_tolerance_minutes'
    ];

    // --- RELATIONSHIPS ---

    public function classrooms(): HasMany
    {
        return $this->hasMany(Classroom::class);
    }

    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}