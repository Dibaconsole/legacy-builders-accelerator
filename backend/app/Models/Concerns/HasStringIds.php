<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Concerns\HasUlids;

/**
 * New records get a ULID; records imported from the demo dataset keep their readable ids
 * ("a1", "founder.draft"), so route binding accepts any short safe string.
 */
trait HasStringIds
{
    use HasUlids;

    protected function isValidUniqueId($value): bool
    {
        return is_string($value) && strlen($value) <= 40 && preg_match('/^[A-Za-z0-9._-]+$/', $value) === 1;
    }
}
