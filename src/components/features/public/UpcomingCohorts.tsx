"use client";

import { Stagger, StaggerItem } from "@/components/motion";
import { ButtonLink, Card, DescriptionItem, EmptyState } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectCohorts } from "@/store/selectors";

/** Cohorts in planning / admissions, with key dates (program page). */
export function UpcomingCohorts() {
  const { t, href, date } = useI18n();
  const p = t.program;
  const cohorts = useAppSelector(selectCohorts).filter((c) => ["ADMISSIONS_OPEN", "ADMISSIONS_CLOSED", "PLANNING"].includes(c.status));
  if (cohorts.length === 0) return <EmptyState>{p.cohortsEmpty}</EmptyState>;
  const tbc = t.common.toBeConfirmed;
  return (
    <Stagger className="grid gap-4 md:grid-cols-2">
      {cohorts.map((cohort) => (
        <StaggerItem key={cohort.id}>
          <Card className="h-full">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-forest-900">{cohort.name}</h3>
              <span className="text-xs font-semibold text-gold-700">{t.admin.cohortStatus[cohort.status]}</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <DescriptionItem term={p.deadline}>{cohort.deadline ? date(cohort.deadline) : tbc}</DescriptionItem>
              <DescriptionItem term={p.starts}>{cohort.start ? date(cohort.start) : tbc}</DescriptionItem>
              <DescriptionItem term={p.capacity}>{cohort.capacity ?? tbc}</DescriptionItem>
              <DescriptionItem term={p.fee}>{tbc}</DescriptionItem>
            </dl>
            {cohort.status === "ADMISSIONS_OPEN" && (
              <ButtonLink href={href(routes.apply)} className="mt-4">
                {t.nav.apply}
              </ButtonLink>
            )}
          </Card>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
