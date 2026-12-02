"use client";

import { useState, type ReactElement } from "react";
import { ApplicationResponses } from "@/components/features/application/ApplicationResponses";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ApplicationStatusBadge } from "@/components/shared/StatusBadges";
import { Alert, EmptyState } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { useAppSelector } from "@/store/hooks";
import { selectApplications, selectCohorts, selectUsers } from "@/store/selectors";
import { ReviewForm, ReviewsPanel, TransitionPanel } from "./DecisionPanels";
import { ClarificationPanel, HistoryPanel, InterviewPanel } from "./FollowUpPanels";

export interface ApplicationDetailProps {
  id: string;
}

/** Admissions workspace for one application (responses + decision side panels). */
export function ApplicationDetail({ id }: ApplicationDetailProps) {
  const { t } = useI18n();
  const { user, can } = useSession();
  const app = useAppSelector(selectApplications).find((a) => a.id === id);
  const cohorts = useAppSelector(selectCohorts);
  const users = useAppSelector(selectUsers);
  const [error, setError] = useState("");

  if (!app) return <EmptyState>404</EmptyState>;
  const managesAll = can("admissions:view_all");
  const myReview = app.reviews.find((r) => r.reviewerId === user?.id);
  if (!managesAll && !myReview) return <EmptyState>{t.common.noPermission}</EmptyState>;

  const applicant = users.find((u) => u.id === app.applicantId);
  const panels = [
    managesAll && <TransitionPanel key="move" app={app} onError={setError} />,
    <ReviewsPanel key="reviews" app={app} />,
    myReview && !myReview.submittedAt && <ReviewForm key="form" app={app} onError={setError} />,
    can("admissions:clarify") && <ClarificationPanel key="clar" app={app} />,
    can("admissions:interview") && <InterviewPanel key="interview" app={app} />,
    <HistoryPanel key="history" app={app} />,
  ].filter(Boolean);

  return (
    <>
      <Reveal className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{cohorts.find((c) => c.id === app.cohortId)?.name ?? "-"}</p>
          <h1 className="mt-1 text-3xl font-semibold text-forest-900">{applicant ? `${applicant.first} ${applicant.last}` : "-"}</h1>
          <p className="text-charcoal-700">{String(app.responses.company?.companyName ?? "-")}</p>
        </div>
        <ApplicationStatusBadge status={app.status} />
      </Reveal>
      {error && (
        <Alert variant="error" className="mb-5">
          {error}
        </Alert>
      )}
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Reveal delay={0.05} className="min-w-0">
          <h2 className="mb-3 text-lg font-semibold text-forest-900">{t.admin.responses}</h2>
          <ApplicationResponses app={app} editable={false} />
        </Reveal>
        <Stagger delay={0.1} className="space-y-5">
          {panels.map((panel, i) => (
            <StaggerItem key={(panel as ReactElement).key ?? i}>{panel}</StaggerItem>
          ))}
        </Stagger>
      </div>
    </>
  );
}
