<?php

namespace App\Services;

use App\Models\AuditLog;

class AuditLogger
{
    public function log(string $action, string $entity, ?string $actorId = null): void
    {
        AuditLog::create([
            'actor_id' => $actorId ?? auth()->id(),
            'action' => $action,
            'entity' => mb_substr($entity, 0, 255),
            'ip' => request()?->ip(),
            'created_at' => now(),
        ]);
    }
}
