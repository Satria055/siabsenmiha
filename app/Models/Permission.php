<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'school_id',
        'date',
        'type',
        'reason',
        'proof_file',
        'status',
        'admin_note'
    ];

    // Relasi ke User (Siapa yang izin)
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Relasi ke Sekolah (Unit mana)
    public function school()
    {
        return $this->belongsTo(School::class);
    }
}