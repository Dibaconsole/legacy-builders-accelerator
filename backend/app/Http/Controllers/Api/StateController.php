<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\StatePresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StateController extends Controller
{
    /** Platform state visible to the caller (guests get cohorts and curriculum only). */
    public function __invoke(Request $request, StatePresenter $presenter): JsonResponse
    {
        $state = $presenter->snapshot($request->user());

        return response()->json([
            'state' => $state,
            'demo' => config('lba.demo_mode') ? [
                'accounts' => User::query()->where('is_demo', true)->orderBy('created_at')->get()
                    ->map(fn (User $u) => $presenter->user($u))->all(),
            ] : null,
        ]);
    }
}
