<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\SnapshotImporter;
use App\Services\StatePresenter;
use App\Support\Domain;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/** Demonstration tools. Routes exist only when DEMO_MODE=true. */
class DemoController extends Controller
{
    /** "View as": sign in as a demo account (or sign out with null). */
    public function viewAs(Request $request): JsonResponse
    {
        $id = $request->input('userId');
        if (! $id) {
            Auth::guard('web')->logout();
            $request->session()->regenerate();

            return $this->respond();
        }
        $user = User::query()->whereKey($id)->where('is_demo', true)->firstOrFail();
        Auth::login($user);
        $request->session()->regenerate();

        return $this->respond();
    }

    public function reset(Request $request, SnapshotImporter $importer): JsonResponse
    {
        $importer->import(Domain::seed());
        Auth::guard('web')->logout();
        $request->session()->regenerate();

        return $this->respond();
    }

    public function export(StatePresenter $presenter): JsonResponse
    {
        return response()->json($presenter->snapshot(null, true));
    }

    public function import(Request $request, SnapshotImporter $importer): JsonResponse
    {
        $data = $request->json()->all();
        if (! SnapshotImporter::isSnapshot($data)) {
            return response()->json(['error' => 'invalid_snapshot'], 422);
        }
        $importer->import($data);
        Auth::guard('web')->logout();
        $request->session()->regenerate();

        return $this->respond();
    }
}
