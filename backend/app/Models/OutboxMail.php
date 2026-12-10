<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Copy of every email sent by the platform (shown on the outbox page). */
class OutboxMail extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['to', 'subject', 'body', 'verify_for', 'action_url', 'created_at'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}
