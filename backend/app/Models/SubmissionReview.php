<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionReview extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['submission_id', 'version', 'reviewer_id', 'decision', 'feedback', 'created_at'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}
