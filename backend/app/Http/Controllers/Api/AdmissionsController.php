<?php

namespace App\Http\Controllers\Api;

use App\Domain\ApplicationWorkflow;
use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\AdmissionReview;
use App\Models\Application;
use App\Models\Clarification;
use App\Models\Interview;
use App\Models\User;
use App\Support\Domain;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

/** Staff side of admissions: status workflow, reviewers, rubric reviews, clarifications, interviews. */
class AdmissionsController extends Controller
{
    private const STATUS_LABELS = [
        'en' => [
            'DRAFT' => 'Draft', 'SUBMITTED' => 'Submitted', 'UNDER_REVIEW' => 'Under review', 'INTERVIEW' => 'Interview',
            'DECISION_PENDING' => 'Decision pending', 'ACCEPTED' => 'Accepted', 'WAITLISTED' => 'Waitlisted',
            'DECLINED' => 'Declined', 'ENROLLED' => 'Enrolled', 'WITHDRAWN' => 'Withdrawn',
        ],
        'fr' => [
            'DRAFT' => 'Brouillon', 'SUBMITTED' => 'Soumise', 'UNDER_REVIEW' => 'En cours d\'examen', 'INTERVIEW' => 'Entretien',
            'DECISION_PENDING' => 'Décision en attente', 'ACCEPTED' => 'Acceptée', 'WAITLISTED' => 'Liste d\'attente',
            'DECLINED' => 'Refusée', 'ENROLLED' => 'Inscrit(e)', 'WITHDRAWN' => 'Retirée',
        ],
    ];

    public function transition(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate([
            'to' => ['required', Rule::in(ApplicationWorkflow::statuses())],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);
        $user = $request->user();
        $completed = $application->reviews()->whereNotNull('submitted_at')->where('conflict', false)->count();
        $result = ApplicationWorkflow::checkTransition(
            $application->status,
            $data['to'],
            $completed,
            (int) config('lba.min_reviews'),
            $user->hasPermission('admissions:decide'),
            $user->hasPermission('admissions:view_all'),
        );
        if ($result !== true) {
            throw new DomainException($result === 'needs_reviews' ? 'needs_reviews' : 'forbidden', $result === 'needs_reviews' ? 422 : 403);
        }
        $this->applyStatus($application, $data['to'], trim((string) ($data['note'] ?? '')) ?: null);

        return $this->respond();
    }

    public function assignReviewer(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate(['reviewerId' => ['required', 'string', 'exists:users,id']]);
        $reviewer = User::findOrFail($data['reviewerId']);
        if (! $reviewer->hasPermission('admissions:review_assigned')) {
            throw new DomainException('not_a_reviewer');
        }
        if ($reviewer->id === $application->applicant_id) {
            throw new DomainException('self_review');
        }
        AdmissionReview::firstOrCreate(['application_id' => $application->id, 'reviewer_id' => $reviewer->id]);
        $this->audit('admissions.reviewer_assigned', $reviewer->fullName());
        $this->notifier()->notify(
            $reviewer,
            ['en' => 'New application assigned for review', 'fr' => 'Nouvelle candidature à évaluer'],
            ['en' => 'An application has been assigned to you for review.', 'fr' => 'Une candidature vous a été affectée pour évaluation.'],
            '/review',
        );

        return $this->respond();
    }

    public function submitReview(Request $request, Application $application): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'scores' => ['array'],
            'recommendation' => ['nullable', 'string'],
            'comments' => ['nullable', 'string', 'max:5000'],
            'conflict' => ['boolean'],
        ]);
        $review = AdmissionReview::query()->where('application_id', $application->id)->where('reviewer_id', $user->id)->first();
        if (! $review && $user->hasPermission('admissions:view_all') && $user->id !== $application->applicant_id) {
            $review = new AdmissionReview(['application_id' => $application->id, 'reviewer_id' => $user->id]);
        }
        if (! $review) {
            throw new DomainException('not_assigned', 403);
        }

        $conflict = (bool) ($data['conflict'] ?? false);
        $scores = [];
        foreach (Domain::rubric() as $criterion) {
            $scores[$criterion['key']] = isset($data['scores'][$criterion['key']]) ? (int) $data['scores'][$criterion['key']] : null;
        }
        $ws = $conflict ? null : ApplicationWorkflow::weightedScore($scores);
        $rec = $data['recommendation'] ?? null;
        if (! $conflict && ($ws === null || ! in_array($rec, ApplicationWorkflow::RECOMMENDATIONS, true))) {
            throw new DomainException('invalid');
        }

        $review->fill([
            'scores' => $conflict ? null : $scores,
            'weighted_score' => $ws,
            'recommendation' => $conflict ? null : $rec,
            'comments' => trim((string) ($data['comments'] ?? '')),
            'conflict' => $conflict,
            'submitted_at' => now(),
        ])->save();
        $this->audit('admissions.review_submitted', $application->companyName());

        return $this->respond();
    }

    public function requestClarification(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate(['message' => ['required', 'string', 'min:2', 'max:2000']]);
        Clarification::create(['application_id' => $application->id, 'message' => trim($data['message'])]);
        $this->audit('admissions.clarification_requested', $application->companyName());
        $this->notifier()->notify(
            $application->applicant_id,
            ['en' => 'The admissions team has a question', 'fr' => "L'équipe d'admission a une question"],
            [
                'en' => 'Please respond to a clarification request about your application.',
                'fr' => 'Veuillez répondre à une demande de précision concernant votre candidature.',
            ],
            '/apply/status',
        );

        return $this->respond();
    }

    public function scheduleInterview(Request $request, Application $application): JsonResponse
    {
        $data = $request->validate([
            'when' => ['required', 'date'],
            'duration' => ['nullable', 'integer', 'min:10', 'max:240'],
            'url' => ['nullable', 'string', 'max:500', 'regex:/^https:\/\/\S+\.\S+$/'],
        ]);
        $user = $request->user();
        $when = Carbon::parse($data['when'])->utc();
        Interview::create([
            'application_id' => $application->id,
            'scheduled_at' => $when,
            'tz' => $user->tz,
            'duration' => $data['duration'] ?? 45,
            'url' => $data['url'] ?? null,
            'status' => 'SCHEDULED',
            'scheduled_by' => $user->id,
        ]);
        if (in_array($application->status, ['UNDER_REVIEW', 'DECISION_PENDING'], true)) {
            $this->applyStatus($application, 'INTERVIEW');
        }
        $this->audit('admissions.interview_scheduled', $application->companyName());

        $applicant = $application->applicant;
        $local = $when->copy()->setTimezone($applicant?->tz ?: config('lba.default_timezone'));
        $this->notifier()->notify(
            $applicant,
            ['en' => 'Interview invitation', 'fr' => 'Invitation à un entretien'],
            [
                'en' => 'You are invited to an admissions interview on '.$local->locale('en')->isoFormat('LLLL').' ('.$local->tzName.').',
                'fr' => "Vous êtes invité(e) à un entretien d'admission le ".$local->locale('fr')->isoFormat('LLLL').' ('.$local->tzName.').',
            ],
            '/apply/status',
        );

        return $this->respond();
    }

    private function applyStatus(Application $application, string $to, ?string $note = null): void
    {
        ApplicationController::changeStatus($application, $to, auth()->id(), $note);
        $this->audit("application.status → {$to}", $application->companyName());

        if ($to === 'ACCEPTED') {
            $this->notifier()->notify(
                $application->applicant_id,
                ['en' => 'You have been accepted to Legacy Builders Accelerator', 'fr' => 'Vous êtes admis(e) à Legacy Builders Accelerator'],
                [
                    'en' => 'Congratulations! Review the program agreement and confirm your place in the cohort.',
                    'fr' => 'Félicitations ! Lisez la convention de programme et confirmez votre place dans la cohorte.',
                ],
                '/apply/status',
            );

            return;
        }
        $en = self::STATUS_LABELS['en'][$to];
        $fr = self::STATUS_LABELS['fr'][$to];
        $this->notifier()->notify(
            $application->applicant_id,
            ['en' => "Application update: {$en}", 'fr' => "Mise à jour de votre candidature : {$fr}"],
            ['en' => "The status of your application is now \"{$en}\".", 'fr' => "Le statut de votre candidature est désormais « {$fr} »."],
            '/apply/status',
        );
    }
}
