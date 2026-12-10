import type { Role } from "@/constants/roles";
import type { Locale } from "@/i18n/config";
import type { Localized } from "@/model/common";
import type { TranslationStatus } from "@/model/curriculum";
import type { CohortStatus, InquiryType, ReviewDecision } from "@/model/platform";
import { ApiError } from "@/lib/api";
import type { AppThunk } from "../store";
import { attempt, errorCode, request } from "./shared";

/* ------------------------------------------------------------------ */
/* Onboarding                                                          */
/* ------------------------------------------------------------------ */

export const completeOnboardingStep =
  (step: string, data: Record<string, string>): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", `/onboarding/${step}`, { data });

/* ------------------------------------------------------------------ */
/* Sprint submissions                                                  */
/* ------------------------------------------------------------------ */

export type SaveSubmissionResult = { kind: "ok" | "err"; key: "submitted" | "draftSaved" | "readOnlyNote" | "evidenceRequired" };

export const saveSubmission =
  (code: string, input: { content: string; links: string; intent: "draft" | "submit" }): AppThunk<Promise<SaveSubmissionResult | null>> =>
  async (dispatch) => {
    try {
      const res = await request<{ result: "submitted" | "draftSaved" }>(dispatch, "PUT", `/submissions/${code}`, input);
      return { kind: "ok", key: res.result };
    } catch (error) {
      const err = errorCode(error);
      if (err === "readOnlyNote" || err === "evidenceRequired") return { kind: "err", key: err };
      return null;
    }
  };

export type ReviewSubmissionResult = { ok: true } | { ok: false; reason: "self_approval" | "not_reviewable" | "feedback_required" };

export const reviewSubmission =
  (founderId: string, code: string, decision: ReviewDecision, feedback: string): AppThunk<Promise<ReviewSubmissionResult>> =>
  async (dispatch) => {
    try {
      await request(dispatch, "POST", `/founders/${founderId}/submissions/${code}/review`, { decision, feedback });
      return { ok: true };
    } catch (error) {
      const err = errorCode(error);
      return { ok: false, reason: err === "self_approval" || err === "feedback_required" ? err : "not_reviewable" };
    }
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
  }): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", "/cohorts", {
      ...input,
      name: input.name.trim(),
      capacity: input.capacity || null,
      deadline: input.deadline || null,
      start: input.start || null,
      end: input.end || null,
    });

export const changeCohortStatus =
  (id: string, status: CohortStatus): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "PATCH", `/cohorts/${id}/status`, { status });

export const updateSprintTranslation =
  (index: number, input: { title: Localized; outcome: Localized; trStatus: TranslationStatus }): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const sprint = getState().program.sprints[index];
    if (!sprint) return false;
    return attempt(dispatch, "PUT", `/sprints/${sprint.week}`, input);
  };

export const updateDeliverableTranslation =
  (index: number, dIndex: number, input: { title: Localized; instruction: Localized; trStatus: TranslationStatus }): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const deliverable = getState().program.sprints[index]?.dels[dIndex];
    if (!deliverable) return false;
    return attempt(dispatch, "PUT", `/deliverables/${deliverable.code}`, input);
  };

export const grantRole =
  (userId: string, role: Role): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", `/users/${userId}/roles`, { role });

export const revokeRole =
  (userId: string, role: Role): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "DELETE", `/users/${userId}/roles/${role}`);

export const submitInquiry =
  (input: { type: InquiryType; name: string; email: string; org?: string; message: string; data?: Record<string, string> }): AppThunk<
    Promise<boolean>
  > =>
  async (dispatch) => {
    try {
      await request(dispatch, "POST", "/inquiries", {
        ...input,
        org: input.org?.trim() || null,
        data: input.type === "INVESTOR" ? input.data : null,
      });
      return true;
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 422)) errorCode(error);
      return false;
    }
  };

export const markInquiryHandled =
  (id: string): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "PATCH", `/inquiries/${id}/handled`);

export const markAllNotificationsRead = (): AppThunk<Promise<boolean>> => (dispatch) => attempt(dispatch, "POST", "/notifications/read-all");
