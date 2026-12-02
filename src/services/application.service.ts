import { admissionsRubric } from "@/data/admissions";
import { applicationSections, getSection } from "@/data/application-form";
import type { Locale } from "@/i18n/config";
import type {
  ApplicationResponses,
  ApplicationStatus,
  FieldError,
  FieldErrorCode,
  FieldValue,
  FormField,
  FormSection,
  SectionResponses,
  TransitionRequest,
  TransitionResult,
} from "@/model/application";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ()-]{6,30}$/;
const URL_RE = /^https?:\/\/[^\s]+\.[^\s]+/i;

export const MAX_REPEATER_ROWS = 10;

/** Whether a field is visible given the other answers of its section (`showIf`). */
export function isFieldVisible(field: FormField, values: SectionResponses) {
  if (!field.showIf) return true;
  return field.showIf.in.includes(String(values[field.showIf.field] ?? ""));
}

/** Normalise a raw value for storage (trim, truncate, coerce checkboxes, clean repeater rows). */
export function normalizeValue(field: FormField, value: unknown): FieldValue {
  if (value === undefined || value === null) return undefined;
  switch (field.type) {
    case "checkbox":
      return value === true || value === "true" || value === "on";
    case "repeater":
      return Array.isArray(value)
        ? value.slice(0, MAX_REPEATER_ROWS).map((row) => {
            const clean: Record<string, unknown> = {};
            for (const sub of field.fields ?? []) {
              const v = normalizeValue(sub, (row as Record<string, unknown> | null)?.[sub.name]);
              if (v !== undefined && v !== "") clean[sub.name] = v;
            }
            return clean;
          })
        : [];
    default: {
      const text = String(value).split(String.fromCharCode(0)).join("").trim();
      return text.slice(0, field.max ?? 5000);
    }
  }
}

/** Sanitise a whole section before saving it. */
export function sanitizeSection(sectionKey: string, raw: SectionResponses): SectionResponses {
  const section = getSection(sectionKey);
  if (!section) throw new Error("Unknown section");
  const out: SectionResponses = {};
  for (const field of section.fields) {
    const v = normalizeValue(field, raw[field.name]);
    if (v !== undefined && v !== "") out[field.name] = v;
    if (field.allowUnknown && (raw[`${field.name}__na`] === true || raw[`${field.name}__na`] === "true")) {
      out[`${field.name}__na`] = true;
    }
  }
  return out;
}

/** A required field is missing (respecting the "not yet available" escape hatch). */
export function isMissing(field: FormField, value: unknown, values: Record<string, unknown>) {
  if (field.allowUnknown && values[`${field.name}__na`] === true) return false;
  if (field.type === "checkbox") return value !== true;
  if (field.type === "repeater") return !Array.isArray(value) || value.length === 0;
  return value === undefined || value === null || String(value).trim() === "";
}

/** Format error for a non-empty value, or null. */
export function formatError(field: FormField, value: unknown): FieldErrorCode | null {
  if (value === undefined || value === "" || value === null) return null;
  const s = String(value);
  if (field.type === "email" && !EMAIL_RE.test(s)) return "email";
  if (field.type === "url" && !URL_RE.test(s)) return "url";
  if (field.type === "tel" && !PHONE_RE.test(s)) return "phone";
  if (field.type === "number" && (Number.isNaN(Number(s)) || Number(s) < 0)) return "number";
  if (field.max && s.length > field.max) return "max";
  return null;
}

/** Validate one section. `strict` also reports missing required fields. */
export function validateSection(section: FormSection, values: SectionResponses, strict: boolean): FieldError[] {
  const errors: FieldError[] = [];
  for (const field of section.fields) {
    if (!isFieldVisible(field, values)) continue;
    const value = values[field.name];
    if (strict && field.required && isMissing(field, value, values)) {
      errors.push({ section: section.key, field: field.name, code: "required" });
      continue;
    }
    if (field.type === "repeater" && Array.isArray(value)) {
      value.forEach((row, index) => {
        for (const sub of field.fields ?? []) {
          const subValue = row[sub.name];
          const path = `${field.name}.${index}.${sub.name}`;
          if (strict && sub.required && isMissing(sub, subValue, row)) {
            errors.push({ section: section.key, field: path, code: "required" });
          }
          const code = formatError(sub, subValue);
          if (code) errors.push({ section: section.key, field: path, code });
        }
      });
      continue;
    }
    const code = formatError(field, value);
    if (code) errors.push({ section: section.key, field: field.name, code });
  }
  return errors;
}

/** All blocking errors across the application (used before submission). */
export const validateApplication = (responses: ApplicationResponses) =>
  applicationSections.flatMap((s) => validateSection(s, responses[s.key] ?? {}, true));

/** Completion percentage per section and overall, based on required fields. */
export function computeProgress(responses: ApplicationResponses) {
  const per: Record<string, number> = {};
  let done = 0;
  let total = 0;
  for (const section of applicationSections) {
    const values = responses[section.key] ?? {};
    const required = section.fields.filter((f) => f.required && isFieldVisible(f, values));
    const answered = required.filter((f) => !isMissing(f, values[f.name], values)).length;
    per[section.key] = required.length
      ? Math.round((100 * answered) / required.length)
      : Object.keys(values).length || section.key === "documents"
        ? 100
        : 0;
    done += answered;
    total += required.length;
  }
  return { per, overall: total ? Math.round((100 * done) / total) : 0 };
}

/** Human-readable label path of a field ("Co-founders → Email"). */
export function fieldLabelPath(sectionKey: string, path: string, locale: Locale) {
  const section = getSection(sectionKey);
  const [name, , subName] = path.split(".");
  const field = section?.fields.find((f) => f.name === name);
  const sub = subName ? field?.fields?.find((f) => f.name === subName) : null;
  return `${field?.label[locale] ?? name}${sub ? ` → ${sub.label[locale]}` : ""}`;
}

/* ------------------------------------------------------------------ */
/* Status workflow                                                     */
/* ------------------------------------------------------------------ */

export const statusTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  DRAFT: ["SUBMITTED", "WITHDRAWN"],
  SUBMITTED: ["UNDER_REVIEW", "WITHDRAWN"],
  UNDER_REVIEW: ["INTERVIEW", "DECISION_PENDING", "WITHDRAWN"],
  INTERVIEW: ["DECISION_PENDING", "WITHDRAWN"],
  DECISION_PENDING: ["ACCEPTED", "WAITLISTED", "DECLINED", "INTERVIEW", "WITHDRAWN"],
  WAITLISTED: ["ACCEPTED", "DECLINED", "WITHDRAWN"],
  ACCEPTED: ["ENROLLED", "WITHDRAWN"],
  DECLINED: [],
  ENROLLED: [],
  WITHDRAWN: [],
};

/** Decisions that require the decide permission and completed reviews. */
export const decisionStatuses: ApplicationStatus[] = ["ACCEPTED", "WAITLISTED", "DECLINED"];

/** Linear progression shown on the applicant status tracker. */
export const statusTrack: ApplicationStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "INTERVIEW",
  "DECISION_PENDING",
  "ACCEPTED",
  "ENROLLED",
];

export const allStatuses = Object.keys(statusTransitions) as ApplicationStatus[];

export const canTransition = (from: ApplicationStatus, to: ApplicationStatus) => statusTransitions[from].includes(to);

export function checkTransition(req: TransitionRequest): TransitionResult {
  const { from, to } = req;
  if (!canTransition(from, to)) return { ok: false, reason: "invalid_transition" };
  if (to === "ENROLLED" || to === "SUBMITTED") return { ok: false, reason: "applicant_only" };
  if (decisionStatuses.includes(to)) {
    if (!req.canDecide) return { ok: false, reason: "forbidden" };
    if (req.completedReviews < req.minReviews) return { ok: false, reason: "needs_reviews" };
  } else if (!req.canManage) return { ok: false, reason: "forbidden" };
  return { ok: true };
}

/** Weighted rubric score out of 100 (null if any score is not an integer 1–5). */
export function weightedScore(scores: Record<string, number>) {
  let total = 0;
  for (const criterion of admissionsRubric) {
    const n = Number(scores[criterion.key]);
    if (!Number.isInteger(n) || n < 1 || n > 5) return null;
    total += ((n - 1) / 4) * criterion.weight;
  }
  return Math.round(total * 10) / 10;
}

export const UPLOAD_EXTENSIONS = ["pdf", "docx", "pptx", "xlsx", "png", "jpg", "jpeg"];
export const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;
export const SECURE_URL_RE = /^https:\/\/\S+\.\S+$/;
