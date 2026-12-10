<?php

namespace App\Http\Controllers\Api;

use App\Domain\ApplicationForm;
use App\Domain\ApplicationWorkflow;
use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\AdmissionReview;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\ApplicationEvent;
use App\Models\Clarification;
use App\Models\Cohort;
use App\Models\Enrollment;
use App\Support\Domain;
use App\Support\Iso;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Applicant side: draft, autosave, documents, submission, clarifications, enrollment. */
class ApplicationController extends Controller
{
    /** Create the draft if needed; answers with the path to continue on. */
    public function start(Request $request): JsonResponse
    {
        $user = $request->user();
        $app = Application::latestFor($user->id, true);
        if (! $app) {
            $app = Application::create([
                'applicant_id' => $user->id,
                'status' => 'DRAFT',
                'cohort_id' => Cohort::openForAdmissions()?->id,
                'responses' => ['contact' => ['firstName' => $user->first_name, 'lastName' => $user->last_name, 'language' => $user->locale, 'timezone' => $user->tz]],
            ]);
            $this->audit('application.created', $user->email);
        }

        return $this->respond(['path' => $app->status === 'DRAFT' ? '/apply/form/contact' : '/apply/status']);
    }

    /** Autosave one section; answers with non-blocking format errors. */
    public function saveSection(Request $request, Application $application, string $section): JsonResponse
    {
        $this->ownDraft($request, $application);
        $def = Domain::section($section) ?? throw new DomainException('unknown_section', 404);
        $values = ApplicationForm::sanitizeSection($section, (array) $request->input('values', []));

        $responses = $application->responses ?? [];
        $responses[$section] = $values;
        $application->responses = $responses;
        $application->save();
        if ($section === 'company') {
            $this->audit('application.autosave', (string) ($values['companyName'] ?? ''));
        }

        return $this->respond(['errors' => ApplicationForm::validateSection($def, json_decode(json_encode($values), true), false)]);
    }

    public function addDocument(Request $request, Application $application): JsonResponse
    {
        $this->ownDraft($request, $application);
        $request->validate([
            'kind' => ['required', Rule::in(Domain::load('document-kinds'))],
            'url' => ['nullable', 'string', 'max:500'],
            'file' => ['nullable', 'file'],
        ]);
        $doc = ['application_id' => $application->id, 'kind' => $request->string('kind')->toString()];
        $url = trim((string) $request->input('url'));

        if ($url !== '') {
            if (! preg_match('/^https:\/\/\S+\.\S+$/', $url)) {
                throw new DomainException('url');
            }
            $doc['url'] = $url;
        } elseif ($file = $request->file('file')) {
            $ext = strtolower($file->getClientOriginalExtension());
            if ($file->getSize() > config('lba.uploads.max_kb') * 1024) {
                throw new DomainException('size');
            }
            if (! in_array($ext, config('lba.uploads.extensions'), true)) {
                throw new DomainException('type');
            }
            $doc['path'] = $file->store("applications/{$application->id}", config('lba.uploads.disk'));
            $doc['name'] = mb_substr($file->getClientOriginalName(), 0, 255);
            $doc['size'] = $file->getSize();
            $doc['mime'] = $file->getMimeType();
        } else {
            throw new DomainException('invalid');
        }

        ApplicationDocument::create($doc);
        $this->audit('application.document_added', $application->companyName());

        return $this->respond(status: 201);
    }

    public function removeDocument(Request $request, Application $application, ApplicationDocument $document): JsonResponse
    {
        $this->ownDraft($request, $application);
        abort_unless($document->application_id === $application->id, 404);
        if ($document->path) {
            Storage::disk(config('lba.uploads.disk'))->delete($document->path);
        }
        $document->delete();

        return $this->respond();
    }

    public function download(Request $request, ApplicationDocument $document): StreamedResponse
    {
        $user = $request->user();
        $app = $document->application;
        $allowed = $app->applicant_id === $user->id
            || $user->hasPermission('admissions:view_all')
            || ($user->hasPermission('admissions:review_assigned') && AdmissionReview::where('application_id', $app->id)->where('reviewer_id', $user->id)->exists());
        abort_unless($allowed && $document->path, 404);

        return Storage::disk(config('lba.uploads.disk'))->download($document->path, $document->name);
    }

    public function submit(Request $request, Application $application): JsonResponse
    {
        $user = $request->user();
        $this->own($request, $application);
        if (! $user->hasVerifiedEmail()) {
            throw new DomainException('unverified');
        }
        if (! ApplicationWorkflow::canTransition($application->status, 'SUBMITTED')) {
            throw new DomainException('invalid_transition');
        }
        $errors = ApplicationForm::validateApplication($application->responses ?? []);
        if ($errors) {
            return response()->json(['error' => 'incomplete', 'errors' => $errors], 422);
        }

        DB::transaction(function () use ($application, $user) {
            $application->cohort_id ??= Cohort::openForAdmissions()?->id;
            $application->submitted_at = now();
            $this->changeStatus($application, 'SUBMITTED', $user->id);
        });
        $this->audit('application.submitted', $user->email);
        $this->notifier()->notify(
            $user,
            ['en' => 'Application received', 'fr' => 'Candidature reçue'],
            [
                'en' => 'Thank you for applying to Legacy Builders Accelerator. Our admissions team will review your application.',
                'fr' => "Merci d'avoir postulé à Legacy Builders Accelerator. Notre équipe d'admission va examiner votre candidature.",
            ],
            '/apply/status',
        );

        return $this->respond();
    }

    public function withdraw(Request $request, Application $application): JsonResponse
    {
        $this->own($request, $application);
        if (! ApplicationWorkflow::canTransition($application->status, 'WITHDRAWN')) {
            throw new DomainException('invalid_transition');
        }
        $this->changeStatus($application, 'WITHDRAWN', $request->user()->id);
        $this->audit('application.withdrawn', $application->companyName());

        return $this->respond();
    }

    public function answerClarification(Request $request, Application $application, Clarification $clarification): JsonResponse
    {
        $this->own($request, $application);
        abort_unless($clarification->application_id === $application->id, 404);
        $data = $request->validate(['response' => ['required', 'string', 'max:5000']]);
        $clarification->update(['response' => trim($data['response']), 'responded_at' => now()]);
        $this->audit('application.clarification_answered', $application->companyName());

        return $this->respond();
    }

    /** Accept the offer: enrollment + founder role. */
    public function enroll(Request $request, Application $application): JsonResponse
    {
        $user = $request->user();
        $this->own($request, $application);
        if ($application->status !== 'ACCEPTED' || ! $application->cohort_id) {
            throw new DomainException('not_accepted');
        }
        $request->validate(['agreement' => ['accepted'], 'conduct' => ['accepted']]);

        DB::transaction(function () use ($application, $user) {
            $at = Iso::now();
            $company = $application->responses['company'] ?? [];
            Enrollment::updateOrCreate(['user_id' => $user->id], [
                'cohort_id' => $application->cohort_id,
                'status' => 'ONBOARDING',
                'steps' => ['agreement' => ['done' => $at], 'conduct' => ['done' => $at]],
                'venture' => array_filter([
                    'name' => (string) ($company['companyName'] ?? 'Venture'),
                    'industry' => $company['industry'] ?? null,
                    'stage' => $company['stage'] ?? null,
                ]),
            ]);
            $this->changeStatus($application, 'ENROLLED', $user->id, 'Program agreement and code of conduct accepted.');
            $user->grantRole('founder');
        });
        $this->audit('enrollment.created', $user->email);
        $this->notifier()->notify(
            $user,
            ['en' => 'Welcome to your cohort', 'fr' => 'Bienvenue dans votre cohorte'],
            [
                'en' => 'Your enrollment is confirmed. Complete your onboarding checklist to activate your founder workspace.',
                'fr' => "Votre inscription est confirmée. Complétez votre liste d'intégration pour activer votre espace fondateur.",
            ],
            '/dashboard',
        );

        return $this->respond();
    }

    public static function changeStatus(Application $application, string $to, ?string $actorId, ?string $note = null): void
    {
        ApplicationEvent::create([
            'application_id' => $application->id,
            'from_status' => $application->status,
            'to_status' => $to,
            'actor_id' => $actorId,
            'note' => $note ?: null,
            'created_at' => now(),
        ]);
        $application->status = $to;
        $application->save();
    }

    private function own(Request $request, Application $application): void
    {
        abort_unless($application->applicant_id === $request->user()->id, 404);
    }

    private function ownDraft(Request $request, Application $application): void
    {
        $this->own($request, $application);
        if ($application->status !== 'DRAFT') {
            throw new DomainException('read_only');
        }
    }
}
