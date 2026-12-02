"use client";

import { Badge } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import type { ApplicationStatus } from "@/model/application";
import type { Tone } from "@/model/common";
import type { SubmissionStatus } from "@/model/platform";

export const applicationStatusTone: Record<ApplicationStatus, Tone> = {
  DRAFT: "neutral",
  SUBMITTED: "blue",
  UNDER_REVIEW: "gold",
  INTERVIEW: "gold",
  DECISION_PENDING: "gold",
  ACCEPTED: "green",
  ENROLLED: "green",
  WAITLISTED: "neutral",
  DECLINED: "red",
  WITHDRAWN: "neutral",
};

export const submissionStatusTone: Record<SubmissionStatus, Tone> = {
  NOT_STARTED: "neutral",
  IN_PROGRESS: "gold",
  SUBMITTED: "blue",
  UNDER_REVIEW: "blue",
  REVISION_REQUIRED: "red",
  RESUBMITTED: "blue",
  APPROVED: "green",
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const { t } = useI18n();
  return <Badge tone={applicationStatusTone[status]}>{t.status[status]}</Badge>;
}

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  const { t } = useI18n();
  return <Badge tone={submissionStatusTone[status]}>{t.sprint.status[status]}</Badge>;
}
