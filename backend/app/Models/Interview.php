<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;

class Interview extends Model
{
    use HasStringIds;

    protected $fillable = ['id', 'application_id', 'scheduled_at', 'tz', 'duration', 'url', 'status', 'scheduled_by'];

    protected function casts(): array
    {
        return ['scheduled_at' => 'datetime', 'duration' => 'integer'];
    }
}
