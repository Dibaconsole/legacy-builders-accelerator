<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\Cohort;
use App\Models\Deliverable;
use App\Models\Inquiry;
use App\Models\Sprint;
use App\Models\User;
use App\Support\Permissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Cohorts, curriculum translations, user roles and inquiries. */
class AdminController extends Controller
{
    private const TR_STATUSES = ['SOURCE', 'DRAFT', 'NEEDS_REVIEW', 'APPROVED'];

    public function createCohort(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'status' => ['required', Rule::in(Cohort::STATUSES)],
            'country' => ['required', 'string', 'size:2'],
            'language' => ['required', Rule::in(['en', 'fr'])],
            'format' => ['nullable', 'string', 'max:32'],
            'capacity' => ['nullable', 'integer', 'min:1', 'max:10000'],
            'deadline' => ['nullable', 'date'],
            'start' => ['nullable', 'date'],
            'end' => ['nullable', 'date', 'after_or_equal:start'],
        ]);
        Cohort::create([
            'name' => trim($data['name']),
            'status' => $data['status'],
            'country' => strtoupper($data['country']),
            'language' => $data['language'],
            'format' => $data['format'] ?? 'virtual',
            'capacity' => $data['capacity'] ?? null,
            'deadline' => $data['deadline'] ?? null,
            'start_date' => $data['start'] ?? null,
            'end_date' => $data['end'] ?? null,
        ]);
        $this->audit('cohort.created', $data['name']);

        return $this->respond(status: 201);
    }

    public function changeCohortStatus(Request $request, Cohort $cohort): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(Cohort::STATUSES)]]);
        $cohort->update(['status' => $data['status']]);
        $this->audit("cohort.status → {$data['status']}", $cohort->name);

        return $this->respond();
    }

    public function updateSprint(Request $request, int $week): JsonResponse
    {
        $data = $request->validate([
            'title.en' => ['required', 'string', 'max:300'], 'title.fr' => ['required', 'string', 'max:300'],
            'outcome.en' => ['required', 'string', 'max:3000'], 'outcome.fr' => ['required', 'string', 'max:3000'],
            'trStatus' => ['required', Rule::in(self::TR_STATUSES)],
        ]);
        $sprint = Sprint::query()->where('week', $week)->firstOrFail();
        $sprint->update(['title' => $data['title'], 'outcome' => $data['outcome'], 'tr_status' => $data['trStatus']]);
        $this->audit('curriculum.sprint_updated', "W{$week}");

        return $this->respond();
    }

    public function updateDeliverable(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'title.en' => ['required', 'string', 'max:300'], 'title.fr' => ['required', 'string', 'max:300'],
            'instruction.en' => ['required', 'string', 'max:5000'], 'instruction.fr' => ['required', 'string', 'max:5000'],
            'trStatus' => ['required', Rule::in(self::TR_STATUSES)],
        ]);
        $deliverable = Deliverable::query()->where('code', $code)->firstOrFail();
        $deliverable->update(['title' => $data['title'], 'instruction' => $data['instruction'], 'tr_status' => $data['trStatus']]);
        $this->audit('curriculum.deliverable_updated', $code);

        return $this->respond();
    }

    public function grantRole(Request $request, User $user): JsonResponse
    {
        $data = $request->validate(['role' => ['required', Rule::in(Permissions::roles())]]);
        $user->grantRole($data['role']);
        $this->audit("user.role_granted {$data['role']}", $user->email);

        return $this->respond();
    }

    public function revokeRole(Request $request, User $user, string $role): JsonResponse
    {
        if ($role === 'super_admin' && $user->id === $request->user()->id) {
            throw new DomainException('cannot_revoke_self');
        }
        if ($role === 'super_admin' && User::query()->whereJsonContains('roles', 'super_admin')->count() <= 1) {
            throw new DomainException('last_admin');
        }
        $user->roles = array_values(array_filter($user->roles ?? [], fn ($r) => $r !== $role));
        $user->save();
        $this->audit("user.role_revoked {$role}", $user->email);

        return $this->respond();
    }

    public function markInquiryHandled(Inquiry $inquiry): JsonResponse
    {
        $inquiry->update(['handled_at' => now()]);
        $this->audit('inquiry.handled', $inquiry->id);

        return $this->respond();
    }
}
