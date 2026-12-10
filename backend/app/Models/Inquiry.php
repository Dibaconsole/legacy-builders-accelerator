<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;

class Inquiry extends Model
{
    use HasStringIds;

    public const TYPES = ['CONTACT', 'PARTNERSHIP', 'INVESTOR'];

    protected $fillable = ['id', 'type', 'name', 'email', 'org', 'message', 'data', 'handled_at', 'created_at'];

    protected function casts(): array
    {
        return ['data' => 'array', 'handled_at' => 'datetime'];
    }
}
