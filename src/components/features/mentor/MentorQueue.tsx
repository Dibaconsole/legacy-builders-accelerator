"use client";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { StaggerList, StaggerListItem } from "@/components/motion";
import { SubmissionStatusBadge } from "@/components/shared/StatusBadges";
import { EmptyState, PageHeader, SegmentedControl, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { AWAITING_REVIEW, findDeliverable } from "@/services/sprint.service";
import { useAppSelector } from "@/store/hooks";
import { selectEnrollments, selectSprints, selectUsers } from "@/store/selectors";

export interface MentorQueueProps {
  /** "all" shows every submitted deliverable, otherwise only those awaiting review. */
  view: string;
}

/** Founder deliverables waiting for mentor review, oldest first. */
export function MentorQueue({ view }: MentorQueueProps) {
  const { t, href, pick, date } = useI18n();
  const s = t.sprint;
  const showAll = view === "all";
  const enrollments = useAppSelector(selectEnrollments);
  const sprints = useAppSelector(selectSprints);
  const users = useAppSelector(selectUsers);

  const items = enrollments
    .flatMap((e) =>
      Object.entries(e.subs)
        .filter(([, sub]) => (showAll ? !["NOT_STARTED", "IN_PROGRESS"].includes(sub.status) : AWAITING_REVIEW.includes(sub.status)))
        .map(([code, sub]) => ({ e, code, sub, found: findDeliverable(sprints, code) })),
    )
    .sort((a, b) => (a.sub.submittedAt ?? "").localeCompare(b.sub.submittedAt ?? ""));

  const nameOf = (id: string) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };

  return (
    <RequirePermission anyOf={["submissions:review"]}>
      <PageHeader eyebrow={s.mentorPortal} title={s.reviewQueue} lead={s.reviewQueueLead} />
      <SegmentedControl
        className="mb-4"
        aria-label={s.reviewQueue}
        value={showAll ? "all" : "pending"}
        items={[
          { value: "pending", label: s.pending, href: href(routes.mentorSubmissions) },
          { value: "all", label: s.all, href: href(`${routes.mentorSubmissions}?view=all`) },
        ]}
      />
      {items.length === 0 ? (
        <EmptyState>{s.noSubmissions}</EmptyState>
      ) : (
        <StaggerList key={view} className="divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
          {items.map(({ e, code, sub, found }) => (
            <StaggerListItem key={`${e.userId}-${code}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <TextLink href={href(routes.mentorSubmission(e.userId, code))}>
                  {code} · {pick(found?.deliverable.title)}
                </TextLink>
                <p className="text-xs text-charcoal-500">
                  {nameOf(e.userId)} · {e.venture.name} · {s.week} {found?.sprint.week} · {s.submittedOn} {date(sub.submittedAt)}
                </p>
              </div>
              <SubmissionStatusBadge status={sub.status} />
            </StaggerListItem>
          ))}
        </StaggerList>
      )}
    </RequirePermission>
  );
}
