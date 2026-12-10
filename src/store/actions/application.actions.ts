import type { ApplicationStatus, FieldError, SectionResponses } from "@/model/application";
import { SECURE_URL_RE, UPLOAD_EXTENSIONS, UPLOAD_MAX_BYTES } from "@/services/application.service";
import { latestApplication } from "@/services/permission.service";
import { ApiError } from "@/lib/api";
import type { AppThunk, RootState } from "../store";
import { attempt, errorCode, request, type ActionResult } from "./shared";

const activeApp = (s: RootState) => latestApplication({ apps: s.applications }, s.users.current, true);

/** Create the draft application if needed. Returns the path to continue on. */
export const startApplication = (): AppThunk<Promise<string>> => async (dispatch, getState) => {
  if (!getState().users.current) return "/apply";
  try {
    const res = await request<{ path: string }>(dispatch, "POST", "/applications");
    return res.path;
  } catch (error) {
    errorCode(error);
    return "/apply";
  }
};

/** Autosave a section. Returns non-blocking format errors to display inline. */
export const saveSection =
  (section: string, raw: SectionResponses): AppThunk<Promise<FieldError[]>> =>
  async (dispatch, getState) => {
    const app = activeApp(getState());
    if (!app || app.status !== "DRAFT") return [];
    try {
      const res = await request<{ errors: FieldError[] }>(dispatch, "PUT", `/applications/${app.id}/sections/${section}`, { values: raw });
      return res.errors ?? [];
    } catch (error) {
      errorCode(error);
      return [];
    }
  };

export type DocumentError = "url" | "size" | "type" | "invalid";

/** Upload a file (or register a secure link) for the active draft. */
export const addDocument =
  (input: { kind: string; url?: string; file?: File | null }): AppThunk<Promise<ActionResult<DocumentError>>> =>
  async (dispatch, getState) => {
    const app = activeApp(getState());
    if (!app || app.status !== "DRAFT") return { ok: false, error: "invalid" };
    const url = input.url?.trim();
    const form = new FormData();
    form.append("kind", input.kind);
    if (url) {
      if (!SECURE_URL_RE.test(url)) return { ok: false, error: "url" };
      form.append("url", url);
    } else if (input.file && input.file.size) {
      const ext = input.file.name.toLowerCase().split(".").pop() ?? "";
      if (input.file.size > UPLOAD_MAX_BYTES) return { ok: false, error: "size" };
      if (!UPLOAD_EXTENSIONS.includes(ext)) return { ok: false, error: "type" };
      form.append("file", input.file);
    } else return { ok: false, error: "invalid" };
    try {
      await request(dispatch, "POST", `/applications/${app.id}/documents`, form);
      return { ok: true };
    } catch (error) {
      const code = errorCode(error);
      if (code === "url" || code === "size" || code === "type") return { ok: false, error: code };
      if (error instanceof ApiError && error.status === 413) return { ok: false, error: "size" };
      return { ok: false, error: "invalid" };
    }
  };

export const removeDocument =
  (docId: string): AppThunk<Promise<boolean>> =>
  async (dispatch, getState) => {
    const app = activeApp(getState());
    if (!app || app.status !== "DRAFT") return false;
    return attempt(dispatch, "DELETE", `/applications/${app.id}/documents/${docId}`);
  };

export const submitApplication =
  (appId: string): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", `/applications/${appId}/submit`);

export const withdrawApplication =
  (appId: string): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", `/applications/${appId}/withdraw`);

export const answerClarification =
  (appId: string, clarId: string, response: string): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", `/applications/${appId}/clarifications/${clarId}/answer`, { response: response.trim() });

/** Accept the offer: the server creates the enrollment and grants the founder role. */
export const enroll = (): AppThunk<Promise<boolean>> => async (dispatch, getState) => {
  const state = getState();
  const app = latestApplication({ apps: state.applications }, state.users.current);
  if (!app || app.status !== "ACCEPTED") return false;
  return attempt(dispatch, "POST", `/applications/${app.id}/enroll`, { agreement: true, conduct: true });
};

/* ------------------------------------------------------------------ */
/* Admissions (staff)                                                  */
/* ------------------------------------------------------------------ */

export const transitionApplication =
  (appId: string, to: ApplicationStatus, note: string): AppThunk<Promise<ActionResult<"needs_reviews" | "forbidden">>> =>
  async (dispatch) => {
    try {
      await request(dispatch, "POST", `/applications/${appId}/transition`, { to, note: note.trim() || null });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorCode(error) === "needs_reviews" ? "needs_reviews" : "forbidden" };
    }
  };

export const assignReviewer =
  (appId: string, reviewerId: string): AppThunk<Promise<boolean>> =>
  async (dispatch) => {
    if (!reviewerId) return false;
    return attempt(dispatch, "POST", `/applications/${appId}/reviewers`, { reviewerId });
  };

export const submitAdmissionReview =
  (
    appId: string,
    input: { scores: Record<string, number>; recommendation: string; comments: string; conflict: boolean },
  ): AppThunk<Promise<ActionResult<"invalid">>> =>
  async (dispatch) => {
    try {
      await request(dispatch, "POST", `/applications/${appId}/reviews`, input);
      return { ok: true };
    } catch (error) {
      errorCode(error);
      return { ok: false, error: "invalid" };
    }
  };

export const requestClarification =
  (appId: string, message: string): AppThunk<Promise<boolean>> =>
  async (dispatch) => {
    if (!message.trim()) return false;
    return attempt(dispatch, "POST", `/applications/${appId}/clarifications`, { message: message.trim() });
  };

export const scheduleInterview =
  (appId: string, input: { when: Date; duration: number; url?: string }): AppThunk<Promise<boolean>> =>
  async (dispatch) => {
    if (Number.isNaN(+input.when)) return false;
    try {
      await request(dispatch, "POST", `/applications/${appId}/interviews`, {
        when: input.when.toISOString(),
        duration: input.duration || 45,
        url: input.url?.trim() || null,
      });
      return true;
    } catch (error) {
      errorCode(error);
      return false;
    }
  };
