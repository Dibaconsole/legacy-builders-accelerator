<?php

namespace App\Http\Controllers;

use App\Services\AuditLogger;
use App\Services\Notifier;
use App\Services\StatePresenter;
use Illuminate\Http\JsonResponse;

abstract class Controller
{
    /** Every mutation answers with the refreshed, permission-scoped platform state. */
    protected function respond(array $extra = [], int $status = 200): JsonResponse
    {
        $user = auth()->guard('web')->user()?->fresh();

        return response()->json([...$extra, 'state' => app(StatePresenter::class)->snapshot($user)], $status);
    }

    protected function audit(string $action, string $entity): void
    {
        app(AuditLogger::class)->log($action, $entity);
    }

    protected function notifier(): Notifier
    {
        return app(Notifier::class);
    }
}
