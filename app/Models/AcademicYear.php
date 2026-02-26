<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AcademicYear extends Model
{
    protected $fillable = ['name', 'semester', 'is_active'];

    // Scope untuk mengambil tahun aktif dengan cepat
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}