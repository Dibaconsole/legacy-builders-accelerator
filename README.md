# Legacy Builders Accelerator

Bilingual (EN/FR) founder-development platform: Next.js conversion of the standalone
prototype `legacy-builders-accelerator.html`. Architecture follows the conventions of
`diba-invoice-web` (App Router, `src/`, `@/*` alias, Redux Toolkit slices, `config/`, `model/`,
`services`), with its own component library and design system.

Data lives in a **Laravel 13 API**, a separate repository (`legacy-builders-accelerator-backend`,
cloned next to this one): authentication, applications and admissions, onboarding, sprint
submissions, mentor reviews, administration, notifications, emails and audit. Its README documents
the API.

> Demo mode (`DEMO_MODE=true` / `NEXT_PUBLIC_DEMO_MODE=true`): the database is seeded with fictional
> people and companies; the gold bar offers "View as", export / import and reset (server-side).

## Getting started

Requirements: Node 20+. Start the Laravel API first (see its README: `php artisan serve` on
http://127.0.0.1:8000), then:

```bash
npm install
cp .env.example .env.local   # BACKEND_URL = address of the Laravel API
npm run dev                  # http://localhost:3000 → redirects to /en or /fr

npm run build && npm start
npm run lint && npm run typecheck
```

The browser only talks to Next.js: `next.config.ts` rewrites `/api/*` and `/sanctum/*` to
`BACKEND_URL`, so the Sanctum session cookie and XSRF token are same-origin (no CORS).

After changing the application form, rubric, onboarding steps, curriculum, roles or seed in
`src/`, run `npm run export:backend-data` (writes `resources/data/*.json` in the backend folder,
`../legacy-builders-accelerator-backend` by default, or `BACKEND_DIR=…`), then commit the change
in the backend repository too.

Demo accounts: use the "Demo accounts" list on the sign-in page or the **View as** selector.
Password for every seeded account: `DemoFounder2026`.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 (`@theme`
tokens) · Redux Toolkit · react-hook-form + zod · `motion` (Framer Motion) · lucide-react.

## Structure

```
src/
  app/[locale]/                 root layout per locale (html lang, providers), error, not-found
    (public)/                   marketing shell: home, about, program, curriculum, mentors, events,
                                stories, partners, funding, faq, contact, privacy, terms, apply, signin, signup
    (workspace)/                signed-in shell: apply/form/[section], apply/review, apply/status,
                                dashboard (+ onboarding/[step]), sprints (+ [week]), notifications, outbox,
                                review, mentor/submissions (+ [userId]/[code]), admin/* (overview,
                                applications (+ [id]), cohorts, curriculum, inquiries, users, audit)
  components/
    ui/                         component library (see below): import from "@/components/ui"
    motion/                     Reveal, Stagger/StaggerItem, PageTransition, shared variants
    layout/                     PublicHeader/Footer, WorkspaceShell, DemoToolbar, LanguageSwitcher, guards
    shared/                     cross-feature pieces (status badges)
    features/<area>/            screen components (public, auth, inquiry, application, founder,
                                sprints, communications, admin, admissions, mentor)
  config/                       env.ts (typed env), routes.ts, site.ts
  constants/                    countries, currencies, roles & permissions
  data/                         form schema, curriculum, admissions rubric, legal texts, navigation, seed
  hooks/                        useI18n, useSession, useNavigate, useFloating, useDismiss, useIsClient
  i18n/                         locales config, EN/FR dictionaries, server helpers
  model/                        TypeScript domain types
  providers/                    Store (with persistence), I18n, AppProviders (MotionConfig, Toasts)
  services/                     pure business logic (validation, status workflow, scoring, sprints, permissions)
  store/                        store.ts, hooks, selectors, features/*Slice.ts, actions/* (thunks)
  proxy.ts                      locale redirect (Next 16 "proxy", ex-middleware)
```

Pages are thin Server Components; interactivity lives in client components under
`components/features`. Business rules never live in components: the Laravel API enforces them
(`app/Domain` in the backend), `services/` mirror them for instant feedback, and the thunks in
`store/actions/` call the API (`src/lib/api.ts`) then apply the refreshed state it returns.

## Component library (`src/components/ui`)

| Component | Notes |
| --- | --- |
| `Button`, `ButtonLink` | cva variants `primary · gold · secondary · ghost · danger · inverse · link`, sizes, loading, tap micro-interaction |
| `Card`, `CardTitle`, `StatCard` | base surface and KPI tile |
| `Badge`, `Alert`, `EmptyState`, `Spinner`, `Skeleton`, `PageSkeleton` | states & feedback |
| `Field`, `Label`, `FieldError`, `Input`, `Textarea` | accessible wiring (`aria-invalid`, `aria-describedby`), animated errors |
| `Select` | custom listbox: keyboard (↑↓ Home End Enter Esc, type-ahead), search for long lists, portal positioning |
| `Calendar`, `DatePicker`, `TimePicker`, `DateTimePicker` | keyboard grid calendar, slot picker, combined value |
| `Checkbox`, `RadioGroup` (`pill` / `inline`), `SegmentedControl` | choice controls, sliding indicator |
| `Modal`, `ConfirmDialog` | focus trap, scroll lock, Esc / backdrop |
| `Popover`, `FloatingPanel`, `Tooltip`, `DropdownMenu` | shared floating engine (`useFloating`) |
| `Disclosure`, `Accordion` | animated replacement for `<details>` |
| `DataTable`, `Pagination`, `ProgressBar`, `BarRow`, `Timeline`, `FileInput` | data display |
| `useToast` / `ToastProvider` | bottom-centred toasts |
| `Container`, `PageHeader`, `SectionTitle`, `TextLink`, `BulletList`, `NumberedList`, `DescriptionItem` | typography & layout |

## Animations

`motion` with `MotionConfig reducedMotion="user"` (plus a CSS fallback) so `prefers-reduced-motion`
is respected. Pages fade in via `template.tsx`; sections use `Reveal`/`Stagger` (small fade + 12 px
rise, natural ease-out, ~0.45 s); overlays use short pop-in/out; no bounce or aggressive zoom.

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | metadata base URL |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `en` | fallback when Accept-Language is neither en nor fr |
| `NEXT_PUBLIC_DEMO_MODE` | `true` | enable demo features (demo accounts, sent emails) (must match `DEMO_MODE` in the backend `.env`) |
| `NEXT_PUBLIC_DEMO_BAR` | `false` | show the gold demo bar above the header (view as, export / import, reset) |
| `BACKEND_URL` | `http://127.0.0.1:8000` | Laravel API, used by the Next.js server rewrites |
