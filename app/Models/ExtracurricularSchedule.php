<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExtracurricularSchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'extracurricular_id',
        'day',
        'start_time',
        'end_time',
        'location'
    ];

    public function extracurricular()
    {
        return $this->belongsTo(Extracurricular::class);
    }
}