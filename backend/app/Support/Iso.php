<?php

namespace App\Support;

use DateTimeInterface;
use Illuminate\Support\Carbon;

/** ISO-8601 UTC timestamps in the format the frontend uses (`2026-01-01T10:00:00.000Z`). */
final class Iso
{
    public static function of(?DateTimeInterface $date): ?string
    {
        return $date ? Carbon::instance($date)->utc()->format('Y-m-d\TH:i:s.v\Z') : null;
    }

    public static function now(): string
    {
        return self::of(now());
    }

    public static function parse(?string $value): ?Carbon
    {
        return $value ? Carbon::parse($value)->utc() : null;
    }

    public static function day(?DateTimeInterface $date): ?string
    {
        return $date?->format('Y-m-d');
    }
}
