<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExtracurricularJournal extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    // Relasi ke Detail Absensi
    public function details()
    {
        return $this->hasMany(ExtracurricularJournalDetail::class);
    }

    public function extracurricular()
    {
        return $this->belongsTo(Extracurricular::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}