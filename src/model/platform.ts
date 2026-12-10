import type { Role } from "@/constants/roles";
import type { Locale } from "@/i18n/config";
import type { Application } from "./application";
import type { Sprint } from "./curriculum";

export interface User {
  id: string;
  first: string;
  last: string;
  email: string;
  roles: Role[];
  locale: Locale;
  tz: string;
  verified: boolean;
  demo: boolean;
  /** Plain password: only in snapshots written by the standalone prototype (import). */
  pw?: string;
}

export type CohortStatus = "PLANNING" | "ADMISSIONS_OPEN" | "ADMISSIONS_CLOSED" | "IN_PROGRESS" | "COMPLETED";

export interface Cohort {
  id: string;
  name: string;
  country: string;
  language: Locale;
  format: string;
  capacity: number | null;
  status: CohortStatus;
  deadline?: string;
  start?: string;
  end?: string;
  demo: boolean;
}

export type SubmissionStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "REVISION_REQUIRED"
  | "RESUBMITTED"
  | "APPROVED";

export type ReviewDecision = "APPROVED" | "REVISION_REQUIRED" | "UNDER_REVIEW";

export interface SubmissionVersion {
  v: number;
  content: string;
  links: string[];
  at: string;
}

export interface SubmissionReview {
  v: number;
  by: string | null;
  decision: ReviewDecision;
  feedback?: string;
  at: string;
}

export interface Submission {
  status: SubmissionStatus;
  content: string;
  links: string[];
  submittedAt?: string;
  versions: SubmissionVersion[];
  reviews: SubmissionReview[];
}

export type EnrollmentStatus = "ONBOARDING" | "ACTIVE" | "GRADUATED";

export interface Enrollment {
  userId: string;
  cohortId: string;
  status: EnrollmentStatus;
  venture: { name: string; industry?: string; stage?: string };
  steps: Record<string, { done: string; data?: Record<string, unknown> }>;
  subs: Record<string, Submission>;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  at: string;
  read?: boolean;
}

export interface OutboxMail {
  to: string;
  subject: string;
  body: string;
  at: string;
  verifyFor?: string;
  /** Link carried by the email (verification, password reset…), shown to its recipient. */
  actionUrl?: string;
}

export type InquiryType = "CONTACT" | "PARTNERSHIP" | "INVESTOR";

export interface Inquiry {
  id: string;
  type: InquiryType;
  name: string;
  email: string;
  org?: string;
  message: string;
  at: string;
  data?: Record<string, string>;
  handled?: boolean;
}

export interface AuditEntry {
  at: string;
  actor: string | null;
  action: string;
  entity: string;
}

/**
 * Serializable snapshot of the whole demo platform.
 * Kept identical to the standalone export format so JSON files stay compatible.
 */
export interface PlatformSnapshot {
  users: User[];
  apps: Application[];
  cohorts: Cohort[];
  enrollments: Enrollment[];
  sprints: Sprint[];
  notes: Notification[];
  mails: OutboxMail[];
  inquiries: Inquiry[];
  audit: AuditEntry[];
  current: string | null;
  minReviews: number;
}
