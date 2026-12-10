<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;

/** In-app notification (bell icon). Emails are sent separately by the Notifier. */
class AppNotification extends Model
{
    use HasStringIds;

    protected $fillable = ['id', 'user_id', 'title', 'body', 'link', 'read_at', 'created_at'];

    protected function casts(): array
    {
        return ['read_at' => 'datetime'];
    }
}
