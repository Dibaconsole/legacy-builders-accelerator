<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApplicationDocument extends Model
{
    use HasStringIds;

    protected $fillable = ['id', 'application_id', 'kind', 'url', 'name', 'size', 'path', 'mime'];

    protected function casts(): array
    {
        return ['size' => 'integer'];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }
}
