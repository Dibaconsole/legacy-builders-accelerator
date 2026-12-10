<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $applicant_id
 * @property string|null $cohort_id
 * @property string $status
 * @property array<string, array<string, mixed>> $responses
 */
class Application extends Model
{
    use HasStringIds;

    protected $fillable = ['id', 'applicant_id', 'cohort_id', 'status', 'responses', 'submitted_at', 'is_demo', 'created_at'];

    protected function casts(): array
    {
        return ['responses' => 'array', 'submitted_at' => 'datetime', 'is_demo' => 'boolean'];
    }

    public function applicant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'applicant_id');
    }

    public function cohort(): BelongsTo
    {
        return $this->belongsTo(Cohort::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ApplicationDocument::class)->orderBy('created_at');
    }

    public function events(): HasMany
    {
        return $this->hasMany(ApplicationEvent::class)->orderBy('id');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(AdmissionReview::class)->orderBy('id');
    }

    public function clarifications(): HasMany
    {
        return $this->hasMany(Clarification::class)->orderByDesc('created_at');
    }

    public function interviews(): HasMany
    {
        return $this->hasMany(Interview::class)->orderByDesc('created_at');
    }

    public function companyName(): string
    {
        return (string) ($this->responses['company']['companyName'] ?? $this->id);
    }

    /** Latest application of a user (optionally ignoring withdrawn ones). */
    public static function latestFor(string $userId, bool $activeOnly = false): ?self
    {
        return static::query()
            ->where('applicant_id', $userId)
            ->when($activeOnly, fn ($q) => $q->where('status', '!=', 'WITHDRAWN'))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->first();
    }
}
