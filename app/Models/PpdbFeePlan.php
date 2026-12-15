<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string $badge
 * @property string|null $subtitle
 * @property string $monthly_fee
 * @property string $registration_fee
 * @property array<int, array{label: string, value: string}> $components
 * @property string $cta_label
 * @property bool $is_featured
 * @property int $sort_order
 * @property bool $is_active
 */
class PpdbFeePlan extends Model
{
    protected $fillable = [
        'name',
        'badge',
        'subtitle',
        'monthly_fee',
        'registration_fee',
        'components',
        'cta_label',
        'is_featured',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'components' => 'array',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
