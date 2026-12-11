"use client";

import { ArrowRight, Check } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { SubmissionStatusBadge } from "@/components/shared/StatusBadges";
import { Alert, Badge, ButtonLink, Card, EmptyState, PageHeader, ProgressBar, StatCard, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { isSelfServiceStep, onboardingSteps, requiredSteps, teamSteps } from "@/data/onboarding";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import type { Enrollment, SubmissionStatus } from "@/model/platform";
import { currentWeek, isWorkspaceOpen, progressOf, sprintDueDate } from "@/services/sprint.service";
import { useAppSelector } from "@/store/hooks";
import { selectCohorts, selectCurrentEnrollment, selectLatestApplication, selectSprints } from "@/store/selectors";
import { EnrollmentOffer } from "../application/EnrollmentOffer";

/** Founder home: onboarding checklist, current sprint and program progress. */
export function FounderDashboard() {
  const { t, href, fmt, date, pick } = useI18n();
  const f = t.founder;
  const { user } = useSession();
  const enrollment = useAppSelector(selectCurrentEnrollment);
  const app = useAppSelector(selectLatestApplication);
  const cohorts = useAppSelector(selectCohorts);
  const sprints = useAppSelector(selectSprints);
  if (!user) return null;
  const welcome = fmt(f.welcome, { name: user.first });

  if (!enrollment && app?.status === "ACCEPTED") {
    const cohort = cohorts.find((c) => c.id === app.cohortId);
    return (
      <>
        <PageHeader title={welcome} eyebrow={cohort ? `${f.cohort}: ${cohort.name}` : undefined} />
        <EnrollmentOffer />
        <Card className="mt-6 opacity-70">
          <h2 className="text-xl font-semibold text-forest-900">{f.onboardingTitle}</h2>
          <p className="mt-1 text-sm text-charcoal-700">{f.onboardingLead}</p>
          <ul className="mt-4 space-y-2 text-sm text-charcoal-500">
            {onboardingSteps.map((step) => (
              <li key={step} className="flex items-center gap-3">
                <span className="h-5 w-5 rounded-full border border-sand-200" />
                {f.steps[step]}
              </li>
            ))}
          </ul>
        </Card>
      </>
    );
  }

  if (!enrollment)
    return (
      <>
        <PageHeader title={welcome} />
        <EmptyState>
          <p>{f.noEnrollment}</p>
          <ButtonLink href={href(routes.applyStatus)} className="mt-4">
            {f.goToApplication}
          </ButtonLink>
        </EmptyState>
      </>
    );

  const cohort = cohorts.find((c) => c.id === enrollment.cohortId);
  const isDone = (step: string) => !!enrollment.steps[step]?.done || (step === "verify_email" && user.verified);
  const doneCount = requiredSteps.filter(isDone).length;

  return (
    <>
      <PageHeader title={welcome} eyebrow={`${f.cohort}: ${cohort?.name ?? "-"}`} />
      <Stagger className="grid gap-4 sm:grid-cols-3" step={0.06}>
        <StaggerItem>
          <StatCard
            label={f.onboardingTitle}
            value={`${doneCount}/${requiredSteps.length}`}
            hint={`${Math.round((100 * doneCount) / requiredSteps.length)}% ${f.complete}`}
            className="h-full"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard label={t.admin.startDate} value={cohort?.start ? date(cohort.start) : t.common.toBeConfirmed} className="h-full" />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label={t.common.status}
            value={<Badge tone={enrollment.status === "ACTIVE" ? "green" : "gold"}>{enrollment.status}</Badge>}
            className="h-full"
          />
        </StaggerItem>
      </Stagger>

      <Card className="mt-6">
        <h2 className="text-xl font-semibold text-forest-900">{f.onboardingTitle}</h2>
        <p className="mt-1 text-sm text-charcoal-700">{f.onboardingLead}</p>
        <ul className="mt-5 divide-y divide-sand-200">
          {onboardingSteps.map((step) => {
            const done = isDone(step);
            return (
              <li key={step} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3 text-sm">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                      done ? "bg-forest-700 text-white" : "border border-sand-200",
                    )}
                  >
                    {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <span className={done ? "text-charcoal-500" : "font-medium"}>
                    {f.steps[step]}
                    {step === "cofounders" && <span className="text-xs text-charcoal-500"> ({t.common.optional})</span>}
                  </span>
                </span>
                {done ? (
                  <Badge tone="green">{f.done}</Badge>
                ) : isSelfServiceStep(step) ? (
                  <ButtonLink href={href(routes.onboarding(step))} variant="secondary">
                    {t.common.open}
                  </ButtonLink>
                ) : null}
              </li>
            );
          })}
          {teamSteps.map((step) => {
            const assigned = step === "cohort_assignment";
            return (
              <li key={step} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                      assigned ? "bg-forest-700 text-white" : "border border-dashed border-sand-200",
                    )}
                  >
                    {assigned && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  {f.steps[step]}
                </span>
                <span className="text-xs text-charcoal-500">{assigned ? cohort?.name : f.pendingTeam}</span>
              </li>
            );
          })}
        </ul>
      </Card>

      {isWorkspaceOpen(enrollment.status) ? (
        <SprintOverview enrollment={enrollment} cohortStart={cohort?.start} />
      ) : (
        <Card className="mt-6">
          <h2 className="text-xl font-semibold text-forest-900">{f.curriculumTitle}</h2>
          <Alert className="mt-2">{t.sprint.locked}</Alert>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {sprints.map((s) => (
              <li key={s.week} className="rounded-lg border border-sand-200 px-4 py-3 text-sm opacity-70">
                <span className="eyebrow">
                  {t.curriculum.week} {s.week}
                </span>
                <p className="font-semibold text-forest-900">{pick(s.title)}</p>
                <p className="text-xs text-charcoal-500">
                  {s.dels.length} {t.curriculum.deliverables.toLowerCase()}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </>
  );
}

function SprintOverview({ enrollment, cohortStart }: { enrollment: Enrollment; cohortStart?: string }) {
  const { t, href, date, pick } = useI18n();
  const s = t.sprint;
  const sprints = useAppSelector(selectSprints);
  const statusOf = (code: string): SubmissionStatus => enrollment.subs[code]?.status ?? "NOT_STARTED";
  const week = currentWeek(sprints, statusOf);
  const sprint = sprints.find((x) => x.week === week);
  const progress = progressOf(
    sprints.flatMap((x) => x.dels.map((d) => d.code)),
    statusOf,
  );
  const due = sprintDueDate(cohortStart, week);
  const revisions = sprints.flatMap((x) => x.dels.filter((d) => statusOf(d.code) === "REVISION_REQUIRED").map((d) => ({ d, week: x.week })));
  if (!sprint) return null;

  return (
    <>
      <Stagger className="mt-6 grid gap-4 lg:grid-cols-3" step={0.08}>
        <StaggerItem className="lg:col-span-2">
          <Card className="h-full">
            <p className="eyebrow">
              {s.currentSprint} · {s.week} {week}
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-forest-900">{pick(sprint.title)}</h2>
            <p className="mt-1 text-sm text-charcoal-700">
              {s.objective}: {pick(sprint.outcome)}
            </p>
            {due && (
              <p className="mt-1 text-xs text-charcoal-500">
                {s.due}: {date(due)}
              </p>
            )}
            <ul className="mt-4 space-y-1.5 text-sm">
              {sprint.dels.map((d) => (
                <li key={d.code} className="flex items-center justify-between gap-2">
                  <span>
                    {d.code} · {pick(d.title)}
                  </span>
                  <SubmissionStatusBadge status={statusOf(d.code)} />
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={href(routes.sprint(week))} rightIcon={<ArrowRight className="h-4 w-4" />}>
                {s.continue}
              </ButtonLink>
              <ButtonLink href={href(routes.sprints)} variant="secondary">
                {s.allSprints}
              </ButtonLink>
            </div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{s.progressTitle}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-forest-900">{progress.pct}%</p>
            <ProgressBar value={progress.pct} label={s.progressTitle} className="mt-2" />
            <ul className="mt-3 space-y-1 text-sm text-charcoal-700">
              <li>
                {progress.approved}/{progress.total} {s.approved}
              </li>
              <li>
                {progress.submitted} {s.awaiting}
              </li>
              <li>
                {progress.revision} {s.revisions}
              </li>
            </ul>
          </Card>
        </StaggerItem>
      </Stagger>
      {revisions.length > 0 && (
        <Card className="mt-6 border-[#F1C9CD]">
          <h2 className="text-lg font-semibold text-forest-900">{s.needsRevision}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {revisions.map(({ d, week: w }) => (
              <li key={d.code}>
                <TextLink href={`${href(routes.sprint(w))}#${d.code}`} className="underline">
                  {s.week} {w} · {d.code} · {pick(d.title)}
                </TextLink>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
