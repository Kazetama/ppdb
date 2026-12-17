<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $user_id
 * @property int|null $ppdb_wave_id
 * @property int|null $ppdb_track_id
 * @property int|null $ppdb_major_id
 * @property string|null $registration_number
 * @property string $status
 * @property int $current_step
 * @property array<string, mixed>|null $answers
 * @property array<string, string>|null $sensitive_hashes
 * @property CarbonInterface|null $submitted_at
 * @property int|null $verified_by
 * @property CarbonInterface|null $verified_at
 * @property CarbonInterface|null $test_attended_at
 * @property float|null $interview_score
 * @property string|null $interview_notes
 * @property CarbonInterface|null $reregistered_at
 */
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
        'verified_by',
        'verified_at',
        'test_attended_at',
        'interview_score',
        'interview_notes',
        'reregistered_at',
    ];

    protected function casts(): array
    {
        return [
            'current_step' => 'integer',
            'answers' => 'array',
            'sensitive_hashes' => 'array',
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
            'test_attended_at' => 'datetime',
            'interview_score' => 'float',
            'reregistered_at' => 'datetime',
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
     * @return BelongsTo<User, $this>
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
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
