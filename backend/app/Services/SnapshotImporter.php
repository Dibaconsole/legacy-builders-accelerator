<?php

namespace App\Services;

use App\Models\AdmissionReview;
use App\Models\Application;
use App\Models\ApplicationDocument;
use App\Models\ApplicationEvent;
use App\Models\AppNotification;
use App\Models\AuditLog;
use App\Models\Clarification;
use App\Models\Cohort;
use App\Models\Deliverable;
use App\Models\Enrollment;
use App\Models\Inquiry;
use App\Models\Interview;
use App\Models\OutboxMail;
use App\Models\Sprint;
use App\Models\Submission;
use App\Models\User;
use App\Support\Domain;
use App\Support\Iso;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use InvalidArgumentException;

/**
 * Loads a `PlatformSnapshot` (frontend seed, demo export, standalone prototype export)
 * into the database, replacing every domain record.
 */
class SnapshotImporter
{
    private const TABLES = [
        'audit_logs', 'inquiries', 'outbox_mails', 'app_notifications', 'submission_reviews', 'submission_versions',
        'submissions', 'enrollments', 'deliverables', 'sprints', 'interviews', 'clarifications', 'admission_reviews',
        'application_events', 'application_documents', 'applications', 'cohorts', 'sessions', 'password_reset_tokens', 'users',
    ];

    public static function isSnapshot(mixed $data): bool
    {
        return is_array($data) && is_array($data['users'] ?? null) && is_array($data['apps'] ?? null) && is_array($data['sprints'] ?? null);
    }

    public function import(array $s): void
    {
        if (! self::isSnapshot($s)) {
            throw new InvalidArgumentException('Invalid snapshot');
        }

        DB::transaction(function () use ($s) {
            Schema::disableForeignKeyConstraints();
            foreach (self::TABLES as $table) {
                DB::table($table)->delete();
            }
            Schema::enableForeignKeyConstraints();

            $demoHash = Hash::make((string) config('lba.demo_password'));
            foreach ($s['users'] as $u) {
                $user = new User;
                $user->forceFill([
                    'id' => (string) $u['id'],
                    'first_name' => (string) ($u['first'] ?? ''),
                    'last_name' => (string) ($u['last'] ?? ''),
                    'email' => strtolower((string) $u['email']),
                    'roles' => array_values($u['roles'] ?? ['applicant']),
                    'locale' => ($u['locale'] ?? 'en') === 'fr' ? 'fr' : 'en',
                    'tz' => (string) ($u['tz'] ?? config('lba.default_timezone')),
                    'is_demo' => (bool) ($u['demo'] ?? false),
                    'email_verified_at' => ! empty($u['verified']) ? now() : null,
                ]);
                // Hashed through the model cast unless it is the shared demo hash.
                $user->setRawAttributes(array_merge($user->getAttributes(), [
                    'password' => ! empty($u['pw']) ? Hash::make((string) $u['pw']) : $demoHash,
                ]));
                $user->save();
            }

            foreach ($s['cohorts'] ?? [] as $c) {
                Cohort::create([
                    'id' => (string) $c['id'],
                    'name' => $c['name'],
                    'country' => $c['country'] ?? 'CM',
                    'language' => $c['language'] ?? 'en',
                    'format' => $c['format'] ?? 'virtual',
                    'capacity' => $c['capacity'] ?? null,
                    'status' => $c['status'],
                    'deadline' => $c['deadline'] ?? null,
                    'start_date' => $c['start'] ?? null,
                    'end_date' => $c['end'] ?? null,
                    'is_demo' => (bool) ($c['demo'] ?? false),
                ]);
            }

            foreach ($s['apps'] as $a) {
                $app = new Application([
                    'id' => (string) $a['id'],
                    'applicant_id' => (string) $a['applicantId'],
                    'cohort_id' => $a['cohortId'] ?? null,
                    'status' => $a['status'],
                    'responses' => $a['responses'] ?? [],
                    'submitted_at' => Iso::parse($a['submittedAt'] ?? null),
                    'is_demo' => (bool) ($a['demo'] ?? false),
                ]);
                $app->created_at = Iso::parse($a['createdAt'] ?? null) ?? now();
                $app->save();
                foreach ($a['docs'] ?? [] as $d) {
                    ApplicationDocument::create(['id' => (string) ($d['id'] ?? Str::ulid()), 'application_id' => $app->id, 'kind' => $d['kind'], 'url' => $d['url'] ?? null, 'name' => $d['name'] ?? null, 'size' => $d['size'] ?? null]);
                }
                foreach ($a['events'] ?? [] as $e) {
                    ApplicationEvent::create(['application_id' => $app->id, 'from_status' => $e['from'], 'to_status' => $e['to'], 'actor_id' => $e['actor'] ?? null, 'note' => $e['note'] ?? null, 'created_at' => Iso::parse($e['at'] ?? null) ?? now()]);
                }
                foreach ($a['reviews'] ?? [] as $r) {
                    AdmissionReview::create([
                        'application_id' => $app->id,
                        'reviewer_id' => $r['reviewerId'],
                        'scores' => $r['scores'] ?? null,
                        'weighted_score' => $r['ws'] ?? null,
                        'recommendation' => $r['rec'] ?? null,
                        'comments' => $r['comments'] ?? null,
                        'conflict' => (bool) ($r['coi'] ?? false),
                        'submitted_at' => Iso::parse($r['submittedAt'] ?? null),
                    ]);
                }
                foreach ($a['clar'] ?? [] as $c) {
                    $clar = new Clarification(['id' => (string) $c['id'], 'application_id' => $app->id, 'message' => $c['msg'], 'response' => $c['resp'] ?? null, 'responded_at' => Iso::parse($c['respAt'] ?? null)]);
                    $clar->created_at = Iso::parse($c['at'] ?? null) ?? now();
                    $clar->save();
                }
                foreach ($a['interviews'] ?? [] as $i) {
                    Interview::create(['id' => (string) $i['id'], 'application_id' => $app->id, 'scheduled_at' => Iso::parse($i['at']), 'tz' => $i['tz'] ?? null, 'duration' => $i['dur'] ?? 45, 'url' => $i['url'] ?? null, 'status' => $i['status'] ?? 'SCHEDULED', 'scheduled_by' => $i['by'] ?? null]);
                }
            }

            $sprints = $s['sprints'] ?: Domain::curriculum();
            foreach ($sprints as $sp) {
                $sprint = Sprint::create(['week' => $sp['week'], 'phase' => $sp['phase'] ?? intdiv($sp['week'] - 1, 4), 'title' => $sp['title'], 'outcome' => $sp['outcome'], 'tr_status' => $sp['trStatus'] ?? 'NEEDS_REVIEW']);
                foreach ($sp['dels'] ?? [] as $pos => $d) {
                    Deliverable::create(['sprint_id' => $sprint->id, 'code' => $d['code'], 'title' => $d['title'], 'instruction' => $d['instruction'], 'tr_status' => $d['trStatus'] ?? 'NEEDS_REVIEW', 'position' => $pos]);
                }
            }

            foreach ($s['enrollments'] ?? [] as $e) {
                $enrollment = Enrollment::create(['user_id' => $e['userId'], 'cohort_id' => $e['cohortId'], 'status' => $e['status'], 'venture' => $e['venture'] ?? ['name' => 'Venture'], 'steps' => $e['steps'] ?? []]);
                foreach ($e['subs'] ?? [] as $code => $sub) {
                    $submission = Submission::create(['enrollment_id' => $enrollment->id, 'code' => $code, 'status' => $sub['status'], 'content' => $sub['content'] ?? '', 'links' => $sub['links'] ?? [], 'submitted_at' => Iso::parse($sub['submittedAt'] ?? null)]);
                    foreach ($sub['versions'] ?? [] as $v) {
                        $submission->versions()->create(['version' => $v['v'], 'content' => $v['content'] ?? '', 'links' => $v['links'] ?? [], 'created_at' => Iso::parse($v['at'] ?? null) ?? now()]);
                    }
                    foreach ($sub['reviews'] ?? [] as $r) {
                        $submission->reviews()->create(['version' => $r['v'], 'reviewer_id' => $r['by'] ?? null, 'decision' => $r['decision'], 'feedback' => $r['feedback'] ?? null, 'created_at' => Iso::parse($r['at'] ?? null) ?? now()]);
                    }
                }
            }

            foreach ($s['notes'] ?? [] as $n) {
                $note = new AppNotification(['id' => (string) $n['id'], 'user_id' => $n['userId'], 'title' => $n['title'], 'body' => $n['body'], 'link' => $n['link'] ?? null, 'read_at' => ! empty($n['read']) ? now() : null]);
                $note->created_at = Iso::parse($n['at'] ?? null) ?? now();
                $note->save();
            }
            foreach ($s['mails'] ?? [] as $m) {
                OutboxMail::create(['to' => $m['to'], 'subject' => $m['subject'], 'body' => $m['body'], 'verify_for' => $m['verifyFor'] ?? null, 'created_at' => Iso::parse($m['at'] ?? null) ?? now()]);
            }
            foreach ($s['inquiries'] ?? [] as $q) {
                $inquiry = new Inquiry(['id' => (string) $q['id'], 'type' => $q['type'], 'name' => $q['name'], 'email' => $q['email'], 'org' => $q['org'] ?? null, 'message' => $q['message'], 'data' => $q['data'] ?? null, 'handled_at' => ! empty($q['handled']) ? now() : null]);
                $inquiry->created_at = Iso::parse($q['at'] ?? null) ?? now();
                $inquiry->save();
            }
            foreach ($s['audit'] ?? [] as $l) {
                AuditLog::create(['actor_id' => $l['actor'] ?? null, 'action' => $l['action'], 'entity' => (string) $l['entity'], 'created_at' => Iso::parse($l['at'] ?? null) ?? now()]);
            }
        });
    }
}
