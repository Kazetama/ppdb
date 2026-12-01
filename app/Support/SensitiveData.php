<?php

namespace App\Support;

use Illuminate\Support\Facades\Crypt;

class SensitiveData
{
    /**
     * Encrypt a sensitive value using Laravel's AES-256-CBC cipher.
     */
    public static function encrypt(string $value): string
    {
        return Crypt::encryptString($value);
    }

    /**
     * Decrypt an encrypted sensitive value.
     */
    public static function decrypt(?string $encrypted): ?string
    {
        if ($encrypted === null || $encrypted === '') {
            return null;
        }

        return Crypt::decryptString($encrypted);
    }

    /**
     * Generate a deterministic HMAC-SHA256 blind index for duplicate/lookup checks
     * without storing plaintext sensitive data.
     */
    public static function blindIndex(string $value): string
    {
        $normalized = mb_strtolower(trim($value));

        return hash_hmac('sha256', $normalized, (string) config('app.key'));
    }

    /**
     * Mask a sensitive value for safe UI display.
     */
    public static function mask(?string $value, int $visibleEnd = 4): string
    {
        if ($value === null || $value === '') {
            return '';
        }

        $length = mb_strlen($value);
        if ($length <= $visibleEnd) {
            return str_repeat('*', $length);
        }

        return str_repeat('*', $length - $visibleEnd).mb_substr($value, -$visibleEnd);
    }
}
