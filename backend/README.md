# Legacy Builders Accelerator: API (Laravel 13)

JSON API behind the Next.js frontend (repository root). Sanctum SPA authentication (session
cookie + XSRF token), reached same-origin through the frontend's `/api` and `/sanctum` rewrites.

## Setup

```bash
composer install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite        # or configure DB_CONNECTION=mysql / pgsql
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
php artisan test
```

- `DEMO_MODE=true`: the seeder loads the fictional dataset shared with the frontend
  (`resources/data/seed.json`, password `DEMO_PASSWORD` for every account) and the `/api/demo/*`
  routes exist. **Never enable in production.**
- `DEMO_MODE=false`: the seeder loads the curriculum and creates a super admin from
  `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Emails: `MAIL_MAILER=log` in development (see `storage/logs/laravel.log`); set SMTP / a provider
  in production. `MAIL_QUEUE=true` sends them through the queue (`php artisan queue:work`).
  A copy of each email is kept in `outbox_mails` (the "Sent emails" page).
- Uploads: `UPLOADS_DISK` (`local` by default, private; `s3` supported). 10 MB, pdf, docx, pptx,
  xlsx, png, jpg.

## Shared domain definitions

`resources/data/*.json` is generated from the frontend (`npm run export:backend-data` at the
root): application form schema, document kinds, admissions rubric, onboarding steps, curriculum
baseline, roles and permissions, demo seed. Both sides validate with the same definitions.

## Architecture

| Path | Role |
| --- | --- |
| `app/Domain` | business rules ported from `src/services`: form sanitising and validation, status workflow, weighted score, submission rules |
| `app/Services/StatePresenter.php` | serialises the platform in the frontend `PlatformSnapshot` shape, **scoped to the viewer's permissions** |
| `app/Services/Notifier.php` | in-app notification + email (recipient's language) + outbox copy; verification and reset emails |
| `app/Services/SnapshotImporter.php` | loads a snapshot (seed, demo import, standalone export) into the database |
| `app/Services/Onboarding.php` | onboarding step rules and workspace activation |
| `app/Http/Controllers/Api` | thin controllers; every mutation answers `{ state, ... }` |
| `app/Support/Permissions.php` | role → permissions map; `Gate::before` makes `can:area:action` work everywhere |

Domain errors answer HTTP 422 (or 401 / 403 / 404) with `{ "error": "<code>" }`; the frontend maps
the code to a translated message.

## Endpoints

| Method & path | Permission | Purpose |
| --- | --- | --- |
| `GET /api/state` | none | platform state visible to the caller (+ demo accounts in demo mode) |
| `POST /api/auth/register` · `login` · `logout` | none / auth | account, session |
| `POST /api/auth/email/resend` · `GET /api/auth/email/verify/{id}/{hash}` | auth / signed | email verification (redirects to `/{locale}/verify-email`) |
| `POST /api/auth/forgot-password` · `reset-password` | none | password reset (link to `/{locale}/reset-password`) |
| `PATCH /api/me` | auth | name, locale, timezone |
| `POST /api/applications` | `application:own` | create / resume the draft |
| `PUT /api/applications/{id}/sections/{key}` | owner, draft | autosave a section (returns format errors) |
| `POST · DELETE /api/applications/{id}/documents[/{doc}]` | owner, draft | upload a file or a secure link |
| `GET /api/documents/{doc}/download` | owner, admissions | download an uploaded file |
| `POST /api/applications/{id}/submit` · `withdraw` · `enroll` | owner | workflow actions of the applicant |
| `POST /api/applications/{id}/clarifications/{c}/answer` | owner | answer a clarification |
| `POST /api/applications/{id}/transition` | `admissions:view_all` (+ `admissions:decide` for decisions) | status workflow |
| `POST /api/applications/{id}/reviewers` | `admissions:assign` | assign a reviewer |
| `POST /api/applications/{id}/reviews` | `admissions:review_assigned` | rubric review / conflict of interest |
| `POST /api/applications/{id}/clarifications` | `admissions:clarify` | ask the applicant |
| `POST /api/applications/{id}/interviews` | `admissions:interview` | schedule an interview |
| `POST /api/onboarding/{step}` | `founder:workspace` | complete an onboarding step |
| `PUT /api/submissions/{code}` | `founder:workspace` | save a draft or submit a deliverable |
| `POST /api/founders/{userId}/submissions/{code}/review` | `submissions:review` | mentor decision |
| `POST /api/cohorts` · `PATCH /api/cohorts/{id}/status` | `cohort:manage` | cohorts |
| `PUT /api/sprints/{week}` · `PUT /api/deliverables/{code}` | `curriculum:manage` | curriculum translations |
| `POST · DELETE /api/users/{id}/roles[/{role}]` | `users:manage` | roles |
| `POST /api/inquiries` · `PATCH /api/inquiries/{id}/handled` | none / `inquiries:view` | contact, partnership, investor forms |
| `POST /api/notifications/read-all` | auth | mark notifications read |
| `POST /api/demo/view-as` · `reset` · `import`, `GET /api/demo/export` | demo mode only | demonstration tools |

Rate limits: sign-in / sign-up / reset 10 per minute per IP (5 per email), inquiries 10 per hour,
uploads 20 per minute, API 240 per minute.
