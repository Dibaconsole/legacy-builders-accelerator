"use client";

import { Check } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion";
import { Badge, ButtonLink, Card, EmptyState, PageHeader, ProgressBar } from "@/components/ui";
import { routes } from "@/config/routes";
import { milestones, phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import type { SubmissionStatus } from "@/model/platform";
import { isWorkspaceOpen, progressOf, sprintDueDate } from "@/services/sprint.service";
import { useAppSelector } from "@/store/hooks";
import { selectCohorts, selectCurrentEnrollment, selectSprints } from "@/store/selectors";
import { SprintsLocked } from "./SprintsLocked";

/** All 16 sprints grouped by phase, with per-week progress and milestones. */
export function SprintsOverview() {
  const { t, href, pick, date, locale } = useI18n();
  const s = t.sprint;
  const enrollment = useAppSelector(selectCurrentEnrollment);
  const sprints = useAppSelector(selectSprints);
  const cohorts = useAppSelector(selectCohorts);
  if (!enrollment) return <EmptyState>{t.founder.noEnrollment}</EmptyState>;
  if (!isWorkspaceOpen(enrollment.status)) return <SprintsLocked />;

  const statusOf = (code: string): SubmissionStatus => enrollment.subs[code]?.status ?? "NOT_STARTED";
  const cohort = cohorts.find((c) => c.id === enrollment.cohortId);
  const total = progressOf(
    sprints.flatMap((x) => x.dels.map((d) => d.code)),
    statusOf,
  );

  return (
    <>
      <PageHeader
        title={s.allSprints}
        lead={`${total.approved}/${total.total} ${s.approved} · ${total.submitted} ${s.awaiting} · ${total.revision} ${s.revisions}`}
      />
      {phases.map((phase, p) => (
        <section key={p} className="mb-10">
          <h2 className="mb-4 border-b border-sand-200 pb-2 text-xl font-semibold text-forest-900">
            <span className="text-gold-600">
              {t.curriculum.phase} {p + 1} ·
            </span>{" "}
            {pick(phase)}
          </h2>
          <Stagger inView className="grid gap-4 md:grid-cols-2" step={0.06}>
            {sprints
              .filter((x) => x.phase === p)
              .map((sprint) => {
                const progress = progressOf(
                  sprint.dels.map((d) => d.code),
                  statusOf,
                );
                const due = sprintDueDate(cohort?.start, sprint.week);
                return (
                  <StaggerItem key={sprint.week}>
                    <Card className="h-full">
                      <div className="flex items-start justify-between gap-2">
                        <p className="eyebrow">
                          {s.week} {sprint.week}
                        </p>
                        {progress.approved === progress.total ? (
                          <Badge tone="green">
                            <Check className="h-3 w-3" strokeWidth={3} /> {s.status.APPROVED}
                          </Badge>
                        ) : progress.revision ? (
                          <Badge tone="red">
                            {progress.revision} {s.revisions}
                          </Badge>
                        ) : progress.started ? (
                          <Badge tone="gold">{s.status.IN_PROGRESS}</Badge>
                        ) : (
                          <Badge>{s.status.NOT_STARTED}</Badge>
                        )}
                      </div>
                      <h3 className="mt-1 text-lg font-semibold text-forest-900">{pick(sprint.title)}</h3>
                      <p className="mt-1 text-sm text-charcoal-700">{pick(sprint.outcome)}</p>
                      <ProgressBar value={progress.pct} size="sm" className="mt-3" label={s.progressTitle} />
                      <p className="mt-1 text-xs text-charcoal-500">
                        {progress.approved}/{progress.total} {s.approved}
                        {due ? ` · ${s.due}: ${date(due)}` : ""}
                      </p>
                      <div className="mt-4">
                        <ButtonLink href={href(routes.sprint(sprint.week))} variant="secondary">
                          {s.openSprint}
                        </ButtonLink>
                      </div>
                    </Card>
                  </StaggerItem>
                );
              })}
            <StaggerItem className="md:col-span-2">
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-3">
                <Badge tone="gold">
                  {s.milestone} {p + 1}
                </Badge>
                <span className="font-semibold text-forest-900">{milestones[p][locale]}</span>
                <span className="text-xs text-charcoal-500">{s.milestoneNote}</span>
              </div>
            </StaggerItem>
          </Stagger>
        </section>
      ))}
    </>
  );
}
