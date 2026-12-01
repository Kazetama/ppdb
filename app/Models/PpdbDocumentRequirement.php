<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PpdbDocumentRequirement extends Model
{
    protected $fillable = [
        'ppdb_track_id',
        'name',
        'code',
        'description',
        'is_required',
        'max_size_kb',
        'allowed_mimes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
            'max_size_kb' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<PpdbTrack, $this>
     */
    public function track(): BelongsTo
    {
        return $this->belongsTo(PpdbTrack::class, 'ppdb_track_id');
    }
}
