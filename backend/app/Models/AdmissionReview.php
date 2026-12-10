<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdmissionReview extends Model
{
    protected $fillable = ['application_id', 'reviewer_id', 'scores', 'weighted_score', 'recommendation', 'comments', 'conflict', 'submitted_at'];

    protected function casts(): array
    {
        return ['scores' => 'array', 'weighted_score' => 'float', 'conflict' => 'boolean', 'submitted_at' => 'datetime'];
    }
}
