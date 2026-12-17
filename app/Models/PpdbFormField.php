<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $step
 * @property string $section
 * @property string $label
 * @property string $name
 * @property string $type
 * @property array<int, string>|null $options
 * @property array{numeric?: bool, exact_digits?: int, min_digits?: int, max_digits?: int}|null $validation
 * @property string|null $placeholder
 * @property bool $is_required
 * @property bool $is_sensitive
 * @property int $sort_order
 * @property bool $is_active
 */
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
