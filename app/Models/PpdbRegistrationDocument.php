<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PpdbRegistrationDocument extends Model
{
    protected $fillable = [
        'ppdb_registration_id',
        'ppdb_document_requirement_id',
        'file_path',
        'original_name',
        'status',
        'revision_note',
    ];

    /**
     * @return BelongsTo<PpdbRegistration, $this>
     */
    public function registration(): BelongsTo
    {
        return $this->belongsTo(PpdbRegistration::class, 'ppdb_registration_id');
    }

    /**
     * @return BelongsTo<PpdbDocumentRequirement, $this>
     */
    public function requirement(): BelongsTo
    {
        return $this->belongsTo(PpdbDocumentRequirement::class, 'ppdb_document_requirement_id');
    }
}
