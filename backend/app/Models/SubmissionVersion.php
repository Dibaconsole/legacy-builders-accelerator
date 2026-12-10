<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionVersion extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['submission_id', 'version', 'content', 'links', 'created_at'];

    protected function casts(): array
    {
        return ['links' => 'array', 'created_at' => 'datetime'];
    }
}
