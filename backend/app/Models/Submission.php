<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Submission extends Model
{
    protected $fillable = ['enrollment_id', 'code', 'status', 'content', 'links', 'submitted_at'];

    protected function casts(): array
    {
        return ['links' => 'array', 'submitted_at' => 'datetime'];
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }

    public function versions(): HasMany
    {
        return $this->hasMany(SubmissionVersion::class)->orderBy('version');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(SubmissionReview::class)->orderBy('id');
    }
}
