<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PpdbRegistration extends Model
{
    protected $fillable = [
        'user_id',
        'ppdb_wave_id',
        'ppdb_track_id',
        'ppdb_major_id',
        'registration_number',
        'status',
        'current_step',
        'answers',
        'sensitive_hashes',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'current_step' => 'integer',
            'answers' => 'array',
            'sensitive_hashes' => 'array',
            'submitted_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<PpdbWave, $this>
     */
    public function wave(): BelongsTo
    {
        return $this->belongsTo(PpdbWave::class, 'ppdb_wave_id');
    }

    /**
     * @return BelongsTo<PpdbTrack, $this>
     */
    public function track(): BelongsTo
    {
        return $this->belongsTo(PpdbTrack::class, 'ppdb_track_id');
    }

    /**
     * @return BelongsTo<PpdbMajor, $this>
     */
    public function major(): BelongsTo
    {
        return $this->belongsTo(PpdbMajor::class, 'ppdb_major_id');
    }

    /**
     * @return HasMany<PpdbRegistrationDocument, $this>
     */
    public function documents(): HasMany
    {
        return $this->hasMany(PpdbRegistrationDocument::class);
    }
}
