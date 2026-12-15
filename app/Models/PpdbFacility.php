<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $category
 * @property string $title
 * @property string $caption
 * @property string $image_path
 * @property int $sort_order
 * @property bool $is_active
 */
class PpdbFacility extends Model
{
    protected $fillable = [
        'category',
        'title',
        'caption',
        'image_path',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Resolve public image URL (external URL or stored facility image route).
     */
    public function resolvedImageUrl(): string
    {
        if (str_starts_with($this->image_path, 'http://') || str_starts_with($this->image_path, 'https://')) {
            return $this->image_path;
        }

        return route('facility.image', $this->id);
    }
}
