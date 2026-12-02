"use client";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { StaggerList, StaggerListItem } from "@/components/motion";
import { ApplicationStatusBadge } from "@/components/shared/StatusBadges";
import { Badge, EmptyState, PageHeader, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectApplications, selectCurrentUserId } from "@/store/selectors";

/** Applications assigned to the signed-in reviewer. */
export function ReviewQueue() {
  const { t, href, date } = useI18n();
  const me = useAppSelector(selectCurrentUserId);
  const apps = useAppSelector(selectApplications).filter((a) => a.reviews.some((r) => r.reviewerId === me));

  return (
    <RequirePermission anyOf={["admissions:review_assigned"]}>
      <PageHeader title={t.nav.reviews} lead={t.admin.reviewQueue} />
      {apps.length === 0 ? (
        <EmptyState>{t.admin.noAssigned}</EmptyState>
      ) : (
        <StaggerList className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
          {apps.map((app) => {
            const mine = app.reviews.find((r) => r.reviewerId === me);
            return (
              <StaggerListItem key={app.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <TextLink href={href(routes.adminApplication(app.id))}>{String(app.responses.company?.companyName ?? "-")}</TextLink>
                  <p className="text-xs text-charcoal-500">
                    {t.admin.submittedAt}: {date(app.submittedAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <ApplicationStatusBadge status={app.status} />
                  {mine?.submittedAt ? (
                    <Badge tone="green">✓ {mine.ws ?? "COI"}</Badge>
                  ) : (
                    <Badge tone="gold">{t.admin.yourReview}</Badge>
                  )}
                </div>
              </StaggerListItem>
            );
          })}
        </StaggerList>
      )}
    </RequirePermission>
  );
}
