import type { Sprint } from "@/model/curriculum";
import type { EnrollmentStatus, ReviewDecision, SubmissionStatus } from "@/model/platform";

/** Statuses in which the founder can still edit a deliverable. */
const EDITABLE: SubmissionStatus[] = ["NOT_STARTED", "IN_PROGRESS", "REVISION_REQUIRED"];
/** Statuses waiting for a mentor. */
export const AWAITING_REVIEW: SubmissionStatus[] = ["SUBMITTED", "UNDER_REVIEW", "RESUBMITTED"];

export const isEditable = (status: SubmissionStatus) => EDITABLE.includes(status);

/** Status a submission moves to when the founder submits it. */
export function submitStatusFor(status: SubmissionStatus): SubmissionStatus | null {
  if (status === "NOT_STARTED" || status === "IN_PROGRESS") return "SUBMITTED";
  if (status === "REVISION_REQUIRED") return "RESUBMITTED";
  return null;
}

/** Status after saving a draft. */
export const draftStatusFor = (status: SubmissionStatus): SubmissionStatus =>
  status === "NOT_STARTED" ? "IN_PROGRESS" : status;

export type ReviewCheck =
  | { ok: true }
  | { ok: false; reason: "self_approval" | "not_reviewable" | "feedback_required" };

export function checkSubmissionReview(input: {
  status: SubmissionStatus;
  reviewerId: string | null;
  submitterId: string;
  decision: ReviewDecision;
  feedback: string;
}): ReviewCheck {
  if (input.reviewerId === input.submitterId) return { ok: false, reason: "self_approval" };
  if (!AWAITING_REVIEW.includes(input.status)) return { ok: false, reason: "not_reviewable" };
  if (input.decision === "UNDER_REVIEW" && input.status === "UNDER_REVIEW") return { ok: false, reason: "not_reviewable" };
  if (input.decision === "REVISION_REQUIRED" && input.feedback.trim().length < 3)
    return { ok: false, reason: "feedback_required" };
  return { ok: true };
}

/** Sprint workspaces open once onboarding is complete. */
export const isWorkspaceOpen = (status: EnrollmentStatus) => status === "ACTIVE" || status === "GRADUATED";

/** Submission deadline of a week, relative to the cohort start date. */
export function sprintDueDate(start: string | undefined, week: number) {
  if (!start) return null;
  const date = new Date(start);
  date.setUTCDate(date.getUTCDate() + week * 7 - 1);
  return date;
}

export function progressOf(codes: string[], statusOf: (code: string) => SubmissionStatus | undefined) {
  const statuses = codes.map((c) => statusOf(c) ?? "NOT_STARTED");
  const approved = statuses.filter((s) => s === "APPROVED").length;
  return {
    total: codes.length,
    approved,
    submitted: statuses.filter((s) => AWAITING_REVIEW.includes(s)).length,
    revision: statuses.filter((s) => s === "REVISION_REQUIRED").length,
    started: statuses.filter((s) => s !== "NOT_STARTED").length,
    pct: codes.length ? Math.round((100 * approved) / codes.length) : 0,
  };
}

/** First week that still has a non-approved deliverable. */
export function currentWeek(sprints: Sprint[], statusOf: (code: string) => SubmissionStatus) {
  return (
    sprints.find((s) => s.dels.some((d) => statusOf(d.code) !== "APPROVED"))?.week ??
    sprints[sprints.length - 1]?.week ??
    1
  );
}

/** Keep up to 10 secure links from free text (one per line). */
export const parseEvidenceLinks = (text: string) =>
  text
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => /^https:\/\/[^\s]+\.[^\s]+$/i.test(s) && s.length <= 500)
    .slice(0, 10);

export function findDeliverable(sprints: Sprint[], code: string) {
  for (const sprint of sprints) {
    const deliverable = sprint.dels.find((d) => d.code === code);
    if (deliverable) return { sprint, deliverable };
  }
  return null;
}
