<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttendanceSummary extends Model
{
    protected $guarded = ['id'];

    public function summariable()
    {
        return $this->morphTo();
    }
}