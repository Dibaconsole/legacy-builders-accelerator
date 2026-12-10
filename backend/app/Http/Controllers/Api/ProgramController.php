<?php

namespace App\Http\Controllers\Api;

use App\Domain\SprintRules;
use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\Deliverable;
use App\Models\Enrollment;
use App\Models\Submission;
use App\Services\Onboarding;
use App\Support\Iso;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Founder onboarding, deliverable submissions and mentor reviews. */
class ProgramController extends Controller
{
    public function completeOnboardingStep(Request $request, string $step, Onboarding $onboarding): JsonResponse
    {
        $user = $request->user();
        $enrollment = Enrollment::query()->where('user_id', $user->id)->first() ?? throw new DomainException('not_enrolled', 404);
        if (! array_key_exists($step, Onboarding::REQUIRED)) {
            throw new DomainException('unknown_step', 404);
        }

        $raw = (array) $request->input('data', []);
        $data = [];
        foreach (Onboarding::KEYS[$step] as $key) {
            $value = $raw[$key] ?? '';
            $data[$key] = is_scalar($value) ? mb_substr(trim((string) $value), 0, 5000) : '';
        }
        $missing = array_values(array_filter(Onboarding::REQUIRED[$step], fn ($k) => $data[$k] === ''));
        if ($missing) {
            return response()->json(['error' => 'required', 'fields' => $missing], 422);
        }
        $request->merge(['_lang' => $data['lang'] ?? null, '_tz' => $data['tz'] ?? null]);
        $request->validate(['_lang' => ['nullable', Rule::in(['en', 'fr'])], '_tz' => ['nullable', 'timezone:all']]);

        DB::transaction(function () use ($step, $data, $user, $enrollment, $onboarding) {
            if ($step === 'profile') {
                $user->fill(['first_name' => mb_substr($data['firstName'], 0, 80), 'last_name' => mb_substr($data['lastName'], 0, 80)])->save();
            }
            if ($step === 'company') {
                $enrollment->venture = array_filter(['name' => mb_substr($data['name'], 0, 160), 'industry' => $data['industry'] ?: null, 'stage' => $data['stage'] ?: null]);
            }
            if ($step === 'preferences') {
                $user->fill(array_filter(['locale' => $data['lang'] ?: null, 'tz' => $data['tz'] ?: null]))->save();
            }
            $steps = $enrollment->steps ?? [];
            $steps[$step] = ['done' => Iso::now(), 'data' => $data];
            $enrollment->steps = $steps;
            $enrollment->save();
            $onboarding->refreshActivation($enrollment, $user);
        });
        $this->audit("onboarding.{$step}", $user->email);

        return $this->respond();
    }

    public function saveSubmission(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'content' => ['nullable', 'string', 'max:20000'],
            'links' => ['nullable', 'string', 'max:6000'],
            'intent' => ['required', Rule::in(['draft', 'submit'])],
        ]);
        Deliverable::query()->where('code', $code)->firstOr(fn () => throw new DomainException('unknown_deliverable', 404));
        $enrollment = Enrollment::query()->where('user_id', $request->user()->id)->first();
        if (! $enrollment || ! $enrollment->isWorkspaceOpen()) {
            throw new DomainException('workspace_locked', 403);
        }

        $sub = Submission::query()->firstOrNew(['enrollment_id' => $enrollment->id, 'code' => $code], ['status' => 'NOT_STARTED', 'content' => '', 'links' => []]);
        if (! SprintRules::isEditable($sub->status)) {
            throw new DomainException('readOnlyNote');
        }
        $content = trim((string) ($data['content'] ?? ''));
        $links = SprintRules::parseEvidenceLinks((string) ($data['links'] ?? ''));

        if ($data['intent'] === 'submit') {
            $next = SprintRules::submitStatusFor($sub->status) ?? throw new DomainException('readOnlyNote');
            if ($content === '') {
                throw new DomainException('evidenceRequired');
            }
            DB::transaction(function () use ($sub, $content, $links, $next) {
                $sub->fill(['content' => $content, 'links' => $links, 'status' => $next, 'submitted_at' => now()])->save();
                $sub->versions()->create(['version' => $sub->versions()->count() + 1, 'content' => $content, 'links' => $links, 'created_at' => now()]);
            });
            $this->audit('submission.'.($next === 'RESUBMITTED' ? 'resubmitted' : 'submitted'), $code);

            return $this->respond(['result' => 'submitted']);
        }

        $sub->fill(['content' => $content, 'links' => $links, 'status' => SprintRules::draftStatusFor($sub->status)])->save();

        return $this->respond(['result' => 'draftSaved']);
    }

    public function reviewSubmission(Request $request, string $founderId, string $code): JsonResponse
    {
        $data = $request->validate([
            'decision' => ['required', Rule::in(SprintRules::DECISIONS)],
            'feedback' => ['nullable', 'string', 'max:10000'],
        ]);
        $reviewer = $request->user();
        $enrollment = Enrollment::query()->where('user_id', $founderId)->first();
        $sub = $enrollment ? Submission::query()->where('enrollment_id', $enrollment->id)->where('code', $code)->first() : null;
        if (! $sub) {
            throw new DomainException('not_reviewable');
        }
        $feedback = trim((string) ($data['feedback'] ?? ''));
        $check = SprintRules::checkReview($sub->status, $reviewer->id, $founderId, $data['decision'], $feedback);
        if ($check !== true) {
            throw new DomainException($check);
        }

        DB::transaction(function () use ($sub, $reviewer, $data, $feedback) {
            $sub->reviews()->create(['version' => $sub->versions()->count(), 'reviewer_id' => $reviewer->id, 'decision' => $data['decision'], 'feedback' => $feedback ?: null, 'created_at' => now()]);
            $sub->status = $data['decision'];
            $sub->save();
        });
        $this->audit('submission.review.'.strtolower($data['decision']), $code);

        $deliverable = Deliverable::query()->where('code', $code)->first();
        if ($deliverable && $data['decision'] === 'APPROVED') {
            $this->notifier()->notify(
                $founderId,
                ['en' => "Deliverable approved: {$deliverable->title['en']}", 'fr' => "Livrable validé : {$deliverable->title['fr']}"],
                ['en' => 'Your mentor approved this deliverable.', 'fr' => 'Votre mentor a validé ce livrable.'],
                '/sprints',
            );
        }
        if ($deliverable && $data['decision'] === 'REVISION_REQUIRED') {
            $this->notifier()->notify(
                $founderId,
                ['en' => "Revision requested: {$deliverable->title['en']}", 'fr' => "Révision demandée : {$deliverable->title['fr']}"],
                [
                    'en' => 'Your mentor has requested changes. Read the feedback and resubmit.',
                    'fr' => 'Votre mentor demande des modifications. Lisez le retour et soumettez à nouveau.',
                ],
                '/sprints',
            );
        }

        return $this->respond();
    }
}
