<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property array<string, array{done: string, data?: array<string, mixed>}> $steps
 * @property array{name: string, industry?: string, stage?: string} $venture
 */
class Enrollment extends Model
{
    protected $fillable = ['user_id', 'cohort_id', 'status', 'venture', 'steps'];

    protected function casts(): array
    {
        return ['venture' => 'array', 'steps' => 'array'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cohort(): BelongsTo
    {
        return $this->belongsTo(Cohort::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class);
    }

    public function isWorkspaceOpen(): bool
    {
        return in_array($this->status, ['ACTIVE', 'GRADUATED'], true);
    }
}
