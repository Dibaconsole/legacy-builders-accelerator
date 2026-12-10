<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Deliverable extends Model
{
    protected $fillable = ['sprint_id', 'code', 'title', 'instruction', 'tr_status', 'position'];

    protected function casts(): array
    {
        return ['title' => 'array', 'instruction' => 'array'];
    }

    public function sprint(): BelongsTo
    {
        return $this->belongsTo(Sprint::class);
    }
}
