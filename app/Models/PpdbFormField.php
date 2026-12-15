<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PpdbFormField extends Model
{
    protected $fillable = [
        'step',
        'section',
        'label',
        'name',
        'type',
        'options',
        'validation',
        'placeholder',
        'is_required',
        'is_sensitive',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'step' => 'integer',
            'options' => 'array',
            'validation' => 'array',
            'is_required' => 'boolean',
            'is_sensitive' => 'boolean',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
