<?php

namespace App\Services;

use App\Models\AdmissionReview;
use App\Models\Application;
use App\Models\AppNotification;
use App\Models\AuditLog;
use App\Models\Cohort;
use App\Models\Enrollment;
use App\Models\Inquiry;
use App\Models\OutboxMail;
use App\Models\Sprint;
use App\Models\Submission;
use App\Models\User;
use App\Support\Iso;
use App\Support\Permissions;
use Illuminate\Database\Eloquent\Collection;

/**
 * Serialises the platform into the frontend `PlatformSnapshot` shape, limited to what the
 * viewer may see. `$full = true` ignores scoping (demo export).
 */
class StatePresenter
{
    public function snapshot(?User $viewer, bool $full = false): array
    {
        $can = fn (string $p) => $full || ($viewer && $viewer->hasPermission($p));
        $isStaff = $full || ($viewer && (array_any(Permissions::STAFF, $can) || $can('submissions:review')));

        $apps = $this->applications($viewer, $can, $full);
        $enrollments = $this->enrollments($viewer, $can);

        $users = $isStaff
            ? User::query()->orderBy('created_at')->get()
            : $this->referencedUsers($viewer, $apps, $enrollments);

        return [
            'users' => $users->map(fn (User $u) => $this->user($u, $isStaff || $u->id === $viewer?->id))->values()->all(),
            'apps' => $apps->map(fn (Application $a) => $this->application($a, $can('admissions:view_all') || $can('admissions:review_assigned')))->values()->all(),
            'cohorts' => Cohort::query()->orderBy('created_at')->get()->map(fn (Cohort $c) => $this->cohort($c))->all(),
            'enrollments' => $enrollments->map(fn (Enrollment $e) => $this->enrollment($e))->values()->all(),
            'sprints' => $this->sprints(),
            'notes' => $viewer || $full
                ? AppNotification::query()->when(! $full, fn ($q) => $q->where('user_id', $viewer->id))
                    ->orderByDesc('created_at')->orderByDesc('id')->limit(200)->get()->map(fn ($n) => $this->notification($n))->all()
                : [],
            'mails' => $this->mails($viewer, $can, $full),
            'inquiries' => $can('inquiries:view')
                ? Inquiry::query()->orderByDesc('created_at')->get()->map(fn ($i) => $this->inquiry($i))->all()
                : [],
            'audit' => $can('audit:view')
                ? AuditLog::query()->orderByDesc('created_at')->orderByDesc('id')->limit($full ? 5000 : 500)->get()->map(fn ($l) => $this->audit($l))->all()
                : [],
            'current' => $full ? null : $viewer?->id,
            'minReviews' => (int) config('lba.min_reviews'),
        ];
    }

    /** @return Collection<int, Application> */
    private function applications(?User $viewer, callable $can, bool $full): Collection
    {
        if (! $viewer && ! $full) {
            return new Collection;
        }
        $query = Application::query()->with(['documents', 'events', 'reviews', 'clarifications', 'interviews'])->orderBy('created_at')->orderBy('id');
        if (! $can('admissions:view_all')) {
            $query->where(function ($q) use ($viewer, $can) {
                $q->where('applicant_id', $viewer->id);
                if ($can('admissions:review_assigned')) {
                    $q->orWhereIn('id', AdmissionReview::query()->where('reviewer_id', $viewer->id)->select('application_id'));
                }
            });
        }

        return $query->get();
    }

    /** @return Collection<int, Enrollment> */
    private function enrollments(?User $viewer, callable $can): Collection
    {
        if (! $viewer && ! $can('submissions:review')) {
            return new Collection;
        }
        $query = Enrollment::query()->with(['submissions.versions', 'submissions.reviews'])->orderBy('id');
        if (! ($can('submissions:review') || $can('cohort:manage') || $can('admissions:view_all'))) {
            $query->where('user_id', $viewer->id);
        }

        return $query->get();
    }

    /** Viewer + people named in what they can see (actors, reviewers), without contact details. */
    private function referencedUsers(?User $viewer, Collection $apps, Collection $enrollments): Collection
    {
        if (! $viewer) {
            return new Collection;
        }
        $ids = [$viewer->id];
        foreach ($apps as $app) {
            foreach ($app->events as $event) {
                $ids[] = $event->actor_id;
            }
            foreach ($app->interviews as $interview) {
                $ids[] = $interview->scheduled_by;
            }
        }
        foreach ($enrollments as $enrollment) {
            foreach ($enrollment->submissions as $sub) {
                foreach ($sub->reviews as $review) {
                    $ids[] = $review->reviewer_id;
                }
            }
        }

        return User::query()->whereIn('id', array_unique(array_filter($ids)))->get();
    }

    public function user(User $u, bool $withContact = true): array
    {
        return [
            'id' => $u->id,
            'first' => $u->first_name,
            'last' => $u->last_name,
            'email' => $withContact ? $u->email : '',
            'roles' => array_values($u->roles ?? []),
            'locale' => $u->locale,
            'tz' => $u->tz,
            'verified' => $u->email_verified_at !== null,
            'demo' => $u->is_demo,
        ];
    }

    public function application(Application $a, bool $withReviews = true): array
    {
        return array_filter([
            'id' => $a->id,
            'applicantId' => $a->applicant_id,
            'status' => $a->status,
            'cohortId' => $a->cohort_id,
            'responses' => $this->objectify($a->responses ?? []),
            'docs' => $a->documents->map(fn ($d) => array_filter([
                'id' => $d->id,
                'kind' => $d->kind,
                'url' => $d->url,
                'name' => $d->name,
                'size' => $d->size,
                'downloadUrl' => $d->path ? "/api/documents/{$d->id}/download" : null,
            ], fn ($v) => $v !== null))->values()->all(),
            'events' => $a->events->map(fn ($e) => array_filter([
                'from' => $e->from_status,
                'to' => $e->to_status,
                'actor' => $e->actor_id,
                'note' => $e->note,
                'at' => Iso::of($e->created_at),
            ], fn ($v, $k) => $v !== null || $k === 'actor', ARRAY_FILTER_USE_BOTH))->values()->all(),
            'reviews' => $withReviews ? $a->reviews->map(fn ($r) => array_filter([
                'reviewerId' => $r->reviewer_id,
                'scores' => $r->scores,
                'ws' => $r->weighted_score,
                'rec' => $r->recommendation,
                'comments' => $r->comments,
                'coi' => $r->submitted_at ? $r->conflict : null,
                'submittedAt' => Iso::of($r->submitted_at),
            ], fn ($v) => $v !== null))->values()->all() : [],
            'clar' => $a->clarifications->map(fn ($c) => array_filter([
                'id' => $c->id,
                'msg' => $c->message,
                'at' => Iso::of($c->created_at),
                'resp' => $c->response,
                'respAt' => Iso::of($c->responded_at),
            ], fn ($v) => $v !== null))->values()->all(),
            'interviews' => $a->interviews->map(fn ($i) => array_filter([
                'id' => $i->id,
                'at' => Iso::of($i->scheduled_at),
                'tz' => $i->tz,
                'dur' => $i->duration,
                'url' => $i->url,
                'status' => $i->status,
                'by' => $i->scheduled_by,
            ], fn ($v, $k) => $v !== null || $k === 'by', ARRAY_FILTER_USE_BOTH))->values()->all(),
            'createdAt' => Iso::of($a->created_at),
            'submittedAt' => Iso::of($a->submitted_at),
            'demo' => $a->is_demo,
        ], fn ($v, $k) => $v !== null || $k === 'cohortId', ARRAY_FILTER_USE_BOTH);
    }

    public function cohort(Cohort $c): array
    {
        return array_filter([
            'id' => $c->id,
            'name' => $c->name,
            'country' => $c->country,
            'language' => $c->language,
            'format' => $c->format,
            'capacity' => $c->capacity,
            'status' => $c->status,
            'deadline' => Iso::day($c->deadline),
            'start' => Iso::day($c->start_date),
            'end' => Iso::day($c->end_date),
            'demo' => $c->is_demo,
        ], fn ($v, $k) => $v !== null || $k === 'capacity', ARRAY_FILTER_USE_BOTH);
    }

    public function enrollment(Enrollment $e): array
    {
        $subs = [];
        foreach ($e->submissions as $sub) {
            $subs[$sub->code] = $this->submission($sub);
        }

        return [
            'userId' => $e->user_id,
            'cohortId' => $e->cohort_id,
            'status' => $e->status,
            'venture' => (object) ($e->venture ?? []),
            'steps' => $this->objectify($e->steps ?? []),
            'subs' => (object) $subs,
        ];
    }

    public function submission(Submission $s): array
    {
        return array_filter([
            'status' => $s->status,
            'content' => $s->content,
            'links' => $s->links ?? [],
            'submittedAt' => Iso::of($s->submitted_at),
            'versions' => $s->versions->map(fn ($v) => ['v' => $v->version, 'content' => $v->content, 'links' => $v->links ?? [], 'at' => Iso::of($v->created_at)])->all(),
            'reviews' => $s->reviews->map(fn ($r) => array_filter([
                'v' => $r->version,
                'by' => $r->reviewer_id,
                'decision' => $r->decision,
                'feedback' => $r->feedback,
                'at' => Iso::of($r->created_at),
            ], fn ($v, $k) => $v !== null || $k === 'by', ARRAY_FILTER_USE_BOTH))->all(),
        ], fn ($v) => $v !== null);
    }

    public function sprints(): array
    {
        return Sprint::query()->with('deliverables')->orderBy('week')->get()->map(fn (Sprint $s) => [
            'week' => $s->week,
            'phase' => $s->phase,
            'title' => $s->title,
            'outcome' => $s->outcome,
            'trStatus' => $s->tr_status,
            'dels' => $s->deliverables->map(fn ($d) => [
                'code' => $d->code,
                'title' => $d->title,
                'instruction' => $d->instruction,
                'trStatus' => $d->tr_status,
            ])->all(),
        ])->all();
    }

    public function notification(AppNotification $n): array
    {
        return array_filter([
            'id' => $n->id,
            'userId' => $n->user_id,
            'title' => $n->title,
            'body' => $n->body,
            'link' => $n->link,
            'at' => Iso::of($n->created_at),
            'read' => $n->read_at !== null,
        ], fn ($v) => $v !== null);
    }

    private function mails(?User $viewer, callable $can, bool $full): array
    {
        if (! $viewer && ! $full) {
            return [];
        }
        $demo = config('lba.demo_mode');

        return OutboxMail::query()
            ->when(! $can('users:manage'), fn ($q) => $q->where('to', $viewer->email))
            ->orderByDesc('created_at')->orderByDesc('id')->limit(300)->get()
            ->map(fn (OutboxMail $m) => array_filter([
                'to' => $m->to,
                'subject' => $m->subject,
                'body' => $m->body,
                'at' => Iso::of($m->created_at),
                'verifyFor' => $m->verify_for,
                // Action links (verification, password reset) are secrets: only shown to their recipient, or in demo mode.
                'actionUrl' => ($demo || $m->to === $viewer?->email) ? $m->action_url : null,
            ], fn ($v) => $v !== null))->all();
    }

    public function inquiry(Inquiry $i): array
    {
        return array_filter([
            'id' => $i->id,
            'type' => $i->type,
            'name' => $i->name,
            'email' => $i->email,
            'org' => $i->org,
            'message' => $i->message,
            'at' => Iso::of($i->created_at),
            'data' => $i->data,
            'handled' => $i->handled_at !== null,
        ], fn ($v) => $v !== null);
    }

    public function audit(AuditLog $l): array
    {
        return ['at' => Iso::of($l->created_at), 'actor' => $l->actor_id, 'action' => $l->action, 'entity' => $l->entity];
    }

    /** Make sure maps stay JSON objects (PHP encodes empty arrays as `[]`). */
    private function objectify(array $map): object
    {
        $out = [];
        foreach ($map as $key => $value) {
            $out[$key] = is_array($value) && ! array_is_list($value) ? (object) $value : (is_array($value) && $value === [] ? (object) [] : $value);
        }

        return (object) $out;
    }
}
