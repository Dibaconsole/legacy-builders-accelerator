import type { Localized } from "./common";

export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "INTERVIEW"
  | "DECISION_PENDING"
  | "ACCEPTED"
  | "WAITLISTED"
  | "DECLINED"
  | "ENROLLED"
  | "WITHDRAWN";

export type FieldType =
  | "text"
  | "tel"
  | "email"
  | "url"
  | "number"
  | "textarea"
  | "select"
  | "country"
  | "currency"
  | "yesno"
  | "checkbox"
  | "repeater";

export interface Option {
  value: string;
  label: Localized;
}

export interface FormField {
  name: string;
  type: FieldType;
  label: Localized;
  required?: boolean;
  half?: boolean;
  max?: number;
  help?: Localized;
  options?: Option[];
  showIf?: { field: string; in: string[] };
  /** Adds a "not yet available" checkbox that satisfies the requirement. */
  allowUnknown?: boolean;
  fields?: FormField[];
}

export interface FormSection {
  key: string;
  title: Localized;
  intro?: Localized;
  fields: FormField[];
}

export type FieldValue = string | boolean | Record<string, unknown>[] | undefined;
export type SectionResponses = Record<string, FieldValue>;
export type ApplicationResponses = Record<string, SectionResponses>;

export type FieldErrorCode = "required" | "email" | "url" | "number" | "max" | "phone";

export interface FieldError {
  section: string;
  field: string;
  code: FieldErrorCode;
}

export interface ApplicationDocument {
  id: string;
  kind: string;
  url?: string;
  name?: string;
  size?: number;
  /** Authenticated download of an uploaded file. */
  downloadUrl?: string;
}

export interface StatusEvent {
  from: ApplicationStatus;
  to: ApplicationStatus;
  actor: string | null;
  note?: string;
  at: string;
}

export type Recommendation = "STRONG_YES" | "YES" | "MAYBE" | "NO";

export interface AdmissionReview {
  reviewerId: string;
  scores?: Record<string, number>;
  /** Weighted score out of 100. */
  ws?: number | null;
  rec?: Recommendation;
  comments?: string;
  coi?: boolean;
  submittedAt?: string;
}

export interface Clarification {
  id: string;
  msg: string;
  at: string;
  resp?: string;
  respAt?: string;
}

export interface Interview {
  id: string;
  at: string;
  tz?: string;
  dur: number;
  url?: string;
  status: string;
  by: string | null;
}

export interface Application {
  id: string;
  applicantId: string;
  status: ApplicationStatus;
  cohortId: string | null;
  responses: ApplicationResponses;
  docs: ApplicationDocument[];
  events: StatusEvent[];
  reviews: AdmissionReview[];
  clar: Clarification[];
  interviews: Interview[];
  createdAt: string;
  submittedAt?: string;
  demo: boolean;
}

export interface RubricCriterion {
  key: string;
  weight: number;
  label: Localized;
}

export interface TransitionRequest {
  from: ApplicationStatus;
  to: ApplicationStatus;
  completedReviews: number;
  minReviews: number;
  canDecide: boolean;
  canManage: boolean;
}

export type TransitionResult =
  | { ok: true }
  | { ok: false; reason: "invalid_transition" | "applicant_only" | "forbidden" | "needs_reviews" };
