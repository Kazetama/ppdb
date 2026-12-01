<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PpdbMajor extends Model
{
    protected $fillable = [
        'name',
        'code',
        'quota',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'quota' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
