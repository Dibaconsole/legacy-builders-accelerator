<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sprint extends Model
{
    protected $fillable = ['week', 'phase', 'title', 'outcome', 'tr_status'];

    protected function casts(): array
    {
        return ['title' => 'array', 'outcome' => 'array', 'week' => 'integer', 'phase' => 'integer'];
    }

    public function deliverables(): HasMany
    {
        return $this->hasMany(Deliverable::class)->orderBy('position');
    }
}
