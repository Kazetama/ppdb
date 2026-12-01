<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PpdbTrack extends Model
{
    protected $fillable = [
        'name',
        'code',
        'quota',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'quota' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<PpdbDocumentRequirement, $this>
     */
    public function documentRequirements(): HasMany
    {
        return $this->hasMany(PpdbDocumentRequirement::class);
    }
}
