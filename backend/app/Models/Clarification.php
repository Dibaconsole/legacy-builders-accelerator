<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;

class Clarification extends Model
{
    use HasStringIds;

    protected $fillable = ['id', 'application_id', 'message', 'response', 'responded_at', 'created_at'];

    protected function casts(): array
    {
        return ['responded_at' => 'datetime'];
    }
}
