import { requiredSteps } from "@/data/onboarding";
import type { Role } from "@/constants/roles";
import type { Locale } from "@/i18n/config";
import { createId, nowIso } from "@/lib/utils";
import type { Localized } from "@/model/common";
import type { TranslationStatus } from "@/model/curriculum";
import type { CohortStatus, InquiryType, ReviewDecision, Submission } from "@/model/platform";
import {
  checkSubmissionReview,
  draftStatusFor,
  findDeliverable,
  isEditable,
  isWorkspaceOpen,
  parseEvidenceLinks,
  submitStatusFor,
} from "@/services/sprint.service";
import { inquiryHandled, inquiryReceived, notificationsRead } from "../features/communicationsSlice";
import {
  cohortCreated,
  cohortStatusChanged,
  deliverableUpdated,
  onboardingStepCompleted,
  sprintUpdated,
  submissionWritten,
  ventureUpdated,
} from "../features/programSlice";
import { profileUpdated, roleGranted, roleRevoked } from "../features/usersSlice";
import type { AppThunk } from "../store";
import { audit, notify } from "./shared";

/* ------------------------------------------------------------------ */
/* Onboarding                                                          */
/* ------------------------------------------------------------------ */

export const completeOnboardingStep =
  (step: string, data: Record<string, string>): AppThunk =>
  (dispatch, getState) => {
    const state = getState();
    const user = state.users.list.find((u) => u.id === state.users.current);
    const enrollment = state.program.enrollments.find((e) => e.userId === state.users.current);
    if (!user || !enrollment) return;
    if (step === "profile") dispatch(profileUpdated({ id: user.id, first: data.firstName, last: data.lastName }));
    if (step === "company")
      dispatch(ventureUpdated({ userId: user.id, venture: { name: data.name, industry: data.industry, stage: data.stage } }));
    if (step === "preferences") dispatch(profileUpdated({ id: user.id, locale: data.lang as Locale, tz: data.tz }));
    const steps = { ...enrollment.steps, [step]: { done: nowIso() } };
    const verified = step === "verify_email" || user.verified;
    const activate = requiredSteps.every((s) => !!steps[s]?.done || (s === "verify_email" && verified));
    dispatch(onboardingStepCompleted({ userId: user.id, step, at: nowIso(), data, activate }));
    dispatch(audit(`onboarding.${step}`, user.email));
  };

/* ------------------------------------------------------------------ */
/* Sprint submissions                                                  */
/* ------------------------------------------------------------------ */

export type SaveSubmissionResult = { kind: "ok" | "err"; key: "submitted" | "draftSaved" | "readOnlyNote" | "evidenceRequired" };

export const saveSubmission =
  (code: string, input: { content: string; links: string; intent: "draft" | "submit" }): AppThunk<SaveSubmissionResult | null> =>
  (dispatch, getState) => {
    const state = getState();
    const enrollment = state.program.enrollments.find((e) => e.userId === state.users.current);
    if (!enrollment || !isWorkspaceOpen(enrollment.status)) return null;
    const existing: Submission = enrollment.subs[code] ?? {
      status: "NOT_STARTED",
      content: "",
      links: [],
      versions: [],
      reviews: [],
    };
    if (!isEditable(existing.status)) return { kind: "err", key: "readOnlyNote" };
    const content = input.content.trim();
    const links = parseEvidenceLinks(input.links);
    if (input.intent === "submit") {
      const next = submitStatusFor(existing.status);
      if (!next) return null;
      if (!content) return { kind: "err", key: "evidenceRequired" };
      const at = nowIso();
      dispatch(
        submissionWritten({
          userId: enrollment.userId,
          code,
          submission: {
            ...existing,
            content,
            links,
            status: next,
            submittedAt: at,
            versions: [...existing.versions, { v: existing.versions.length + 1, content, links, at }],
          },
        }),
      );
      dispatch(audit(`submission.${next === "RESUBMITTED" ? "resubmitted" : "submitted"}`, code));
      return { kind: "ok", key: "submitted" };
    }
    dispatch(
      submissionWritten({
        userId: enrollment.userId,
        code,
        submission: { ...existing, content, links, status: draftStatusFor(existing.status) },
      }),
    );
    return { kind: "ok", key: "draftSaved" };
  };

export const reviewSubmission =
  (
    founderId: string,
    code: string,
    decision: ReviewDecision,
    feedback: string,
  ): AppThunk<{ ok: true } | { ok: false; reason: "self_approval" | "not_reviewable" | "feedback_required" }> =>
  (dispatch, getState) => {
    const state = getState();
    const enrollment = state.program.enrollments.find((e) => e.userId === founderId);
    const sub = enrollment?.subs[code];
    if (!enrollment || !sub) return { ok: false, reason: "not_reviewable" };
    const check = checkSubmissionReview({
      status: sub.status,
      reviewerId: state.users.current,
      submitterId: founderId,
      decision,
      feedback,
    });
    if (!check.ok) return check;
    const text = feedback.trim();
    dispatch(
      submissionWritten({
        userId: founderId,
        code,
        submission: {
          ...sub,
          status: decision,
          reviews: [...sub.reviews, { v: sub.versions.length, by: state.users.current, decision, feedback: text || undefined, at: nowIso() }],
        },
      }),
    );
    dispatch(audit(`submission.review.${decision.toLowerCase()}`, code));
    const found = findDeliverable(state.program.sprints, code);
    if (found && decision === "APPROVED")
      dispatch(
        notify(
          founderId,
          { en: `Deliverable approved: ${found.deliverable.title.en}`, fr: `Livrable validé : ${found.deliverable.title.fr}` },
          { en: "Your mentor approved this deliverable.", fr: "Votre mentor a validé ce livrable." },
          "/sprints",
        ),
      );
    if (found && decision === "REVISION_REQUIRED")
      dispatch(
        notify(
          founderId,
          { en: `Revision requested: ${found.deliverable.title.en}`, fr: `Révision demandée : ${found.deliverable.title.fr}` },
          {
            en: "Your mentor has requested changes. Read the feedback and resubmit.",
            fr: "Votre mentor demande des modifications. Lisez le retour et soumettez à nouveau.",
          },
          "/sprints",
        ),
      );
    return { ok: true };
  };

/* ------------------------------------------------------------------ */
/* Administration                                                      */
/* ------------------------------------------------------------------ */

export const createCohort =
  (input: {
    name: string;
    status: CohortStatus;
    country: string;
    language: Locale;
    capacity?: number | null;
    deadline?: string;
    start?: string;
    end?: string;
  }): AppThunk =>
  (dispatch) => {
    dispatch(
      cohortCreated({
        id: createId(),
        name: input.name.trim(),
        country: input.country,
        language: input.language,
        format: "virtual",
        capacity: input.capacity || null,
        status: input.status,
        deadline: input.deadline || undefined,
        start: input.start || undefined,
        end: input.end || undefined,
        demo: false,
      }),
    );
    dispatch(audit("cohort.created", input.name));
  };

export const changeCohortStatus =
  (id: string, status: CohortStatus): AppThunk =>
  (dispatch, getState) => {
    dispatch(cohortStatusChanged({ id, status }));
    dispatch(audit(`cohort.status → ${status}`, getState().program.cohorts.find((c) => c.id === id)?.name ?? id));
  };

export const updateSprintTranslation =
  (index: number, input: { title: Localized; outcome: Localized; trStatus: TranslationStatus }): AppThunk =>
  (dispatch, getState) => {
    dispatch(sprintUpdated({ index, ...input }));
    dispatch(audit("curriculum.sprint_updated", `W${getState().program.sprints[index]?.week}`));
  };

export const updateDeliverableTranslation =
  (index: number, dIndex: number, input: { title: Localized; instruction: Localized; trStatus: TranslationStatus }): AppThunk =>
  (dispatch, getState) => {
    dispatch(deliverableUpdated({ index, dIndex, ...input }));
    dispatch(audit("curriculum.deliverable_updated", getState().program.sprints[index]?.dels[dIndex]?.code ?? ""));
  };

export const grantRole =
  (userId: string, role: Role): AppThunk =>
  (dispatch, getState) => {
    dispatch(roleGranted({ id: userId, role }));
    dispatch(audit(`user.role_granted ${role}`, getState().users.list.find((u) => u.id === userId)?.email ?? userId));
  };

export const revokeRole =
  (userId: string, role: Role): AppThunk =>
  (dispatch, getState) => {
    dispatch(roleRevoked({ id: userId, role }));
    dispatch(audit(`user.role_revoked ${role}`, getState().users.list.find((u) => u.id === userId)?.email ?? userId));
  };

export const submitInquiry =
  (input: { type: InquiryType; name: string; email: string; org?: string; message: string; data?: Record<string, string> }): AppThunk =>
  (dispatch) => {
    dispatch(
      inquiryReceived({
        id: createId(),
        type: input.type,
        name: input.name.trim(),
        email: input.email.trim(),
        org: input.org?.trim() || undefined,
        message: input.message.trim(),
        at: nowIso(),
        data: input.type === "INVESTOR" ? input.data : undefined,
      }),
    );
  };

export const markInquiryHandled =
  (id: string): AppThunk =>
  (dispatch) => {
    dispatch(inquiryHandled(id));
    dispatch(audit("inquiry.handled", id));
  };

export const markAllNotificationsRead = (): AppThunk => (dispatch, getState) => {
  const id = getState().users.current;
  if (id) dispatch(notificationsRead(id));
};
