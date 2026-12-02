"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { SubmissionStatusBadge } from "@/components/shared/StatusBadges";
import { Alert, ButtonLink, Card, EmptyState, PageHeader, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { curriculumBaseline, phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import type { SubmissionStatus } from "@/model/platform";
import { isWorkspaceOpen, progressOf, sprintDueDate } from "@/services/sprint.service";
import type { SaveSubmissionResult } from "@/store/actions/program.actions";
import { useAppSelector } from "@/store/hooks";
import { selectCohorts, selectCurrentEnrollment, selectSprints } from "@/store/selectors";
import { DeliverableCard } from "./DeliverableCard";
import { SprintsLocked } from "./SprintsLocked";

export interface SprintDetailProps {
  week: number;
}

export type SprintFeedback = (SaveSubmissionResult & { code: string }) | null;

/** One sprint workspace: masterclass, deadline, deliverables with submissions and feedback. */
export function SprintDetail({ week }: SprintDetailProps) {
  const { t, href, pick, date, locale } = useI18n();
  const s = t.sprint;
  const enrollment = useAppSelector(selectCurrentEnrollment);
  const sprints = useAppSelector(selectSprints);
  const cohorts = useAppSelector(selectCohorts);
  const [feedback, setFeedback] = useState<SprintFeedback>(null);

  if (!enrollment) return <EmptyState>{t.founder.noEnrollment}</EmptyState>;
  if (!isWorkspaceOpen(enrollment.status)) return <SprintsLocked />;
  const sprint = sprints.find((x) => x.week === week);
  if (!sprint) return <EmptyState>404</EmptyState>;

  const statusOf = (code: string): SubmissionStatus => enrollment.subs[code]?.status ?? "NOT_STARTED";
  const progress = progressOf(
    sprint.dels.map((d) => d.code),
    statusOf,
  );
  const cohort = cohorts.find((c) => c.id === enrollment.cohortId);
  const due = sprintDueDate(cohort?.start, week);
  const prev = sprints.find((x) => x.week === week - 1);
  const next = sprints.find((x) => x.week === week + 1);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <TextLink href={href(routes.sprints)}>← {s.allSprints}</TextLink>
        <span className="flex gap-2">
          {prev && (
            <ButtonLink href={href(routes.sprint(prev.week))} variant="ghost" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {s.prev}
            </ButtonLink>
          )}
          {next && (
            <ButtonLink href={href(routes.sprint(next.week))} variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
              {s.next}
            </ButtonLink>
          )}
        </span>
      </div>
      <PageHeader
        title={pick(sprint.title)}
        lead={`${s.objective}: ${pick(sprint.outcome)}`}
        eyebrow={`${s.week} ${week} / ${sprints.length} · ${t.curriculum.phase} ${sprint.phase + 1} · ${pick(phases[sprint.phase])}`}
      />
      {feedback && (
        <Alert variant={feedback.kind === "ok" ? "success" : "error"} className="mb-4">
          {s[feedback.key]} ({feedback.code})
        </Alert>
      )}
      <Stagger className="grid gap-4 sm:grid-cols-3" step={0.06}>
        <StaggerItem>
          <Card compact className="h-full">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{s.masterclass}</p>
            <p className="mt-1 text-sm">
              {s.guestProfile}: <strong>{curriculumBaseline[week - 1]?.guest[locale]}</strong>
            </p>
            <p className="mt-1 text-xs text-charcoal-500">{s.sessionTbc}</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card compact className="h-full">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{s.due}</p>
            <p className="mt-1 font-display text-2xl text-forest-900">{due ? date(due) : t.common.toBeConfirmed}</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card compact className="h-full">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{s.deliverables}</p>
            <p className="mt-1 font-display text-2xl text-forest-900">
              {progress.approved}/{progress.total} <span className="text-sm text-charcoal-500">{s.approved}</span>
            </p>
          </Card>
        </StaggerItem>
      </Stagger>
      <Stagger className="mt-8 space-y-5" step={0.05} delay={0.1}>
        {sprint.dels.map((deliverable, index) => {
          const status = statusOf(deliverable.code);
          const defaultOpen = feedback ? feedback.code === deliverable.code : status === "REVISION_REQUIRED" || (index === 0 && status !== "APPROVED");
          return (
            <StaggerItem key={deliverable.code}>
              <DeliverableCard
                key={`${deliverable.code}-${feedback?.code === deliverable.code ? "fb" : "x"}`}
                deliverable={deliverable}
                submission={enrollment.subs[deliverable.code]}
                status={status}
                defaultOpen={defaultOpen}
                onResult={setFeedback}
                statusBadge={<SubmissionStatusBadge status={status} />}
              />
            </StaggerItem>
          );
        })}
      </Stagger>
    </>
  );
}
