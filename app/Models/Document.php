<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $fillable = ['name', 'file_path', 'description', 'documentable_id', 'documentable_type'];

    // Relasi balik ke pemilik (Siswa/Guru)
    public function documentable()
    {
        return $this->morphTo();
    }
}
