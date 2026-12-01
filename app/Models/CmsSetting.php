<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsSetting extends Model
{
    protected $fillable = [
        'group',
        'key',
        'value',
    ];

    /**
     * Upsert a CMS setting by key.
     */
    public static function setValue(string $key, ?string $value, string $group = 'general'): self
    {
        return self::query()->updateOrCreate(
            ['key' => $key],
            ['group' => $group, 'value' => $value],
        );
    }
}
