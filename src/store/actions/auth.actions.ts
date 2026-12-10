import type { Locale } from "@/i18n/config";
import { ApiError, reportApiError } from "@/lib/api";
import type { User } from "@/model/platform";
import type { AppThunk, RootState } from "../store";
import { attempt, errorCode, request, type ActionResult } from "./shared";

export const PASSWORD_RULE = (pw: string) => pw.length >= 10 && /[A-Za-z]/.test(pw) && /\d/.test(pw);

const signedIn = (s: RootState) => s.users.list.find((u) => u.id === s.users.current) ?? null;

export type SignInError = "invalid" | "throttled";

/** Returns the signed-in user, or an error code. */
export const signIn =
  (email: string, password: string): AppThunk<Promise<{ ok: true; user: User } | { ok: false; error: SignInError }>> =>
  async (dispatch, getState) => {
    try {
      await request(dispatch, "POST", "/auth/login", { email, password, remember: true });
      const user = signedIn(getState());
      return user ? { ok: true, user } : { ok: false, error: "invalid" };
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) return { ok: false, error: "throttled" };
      if (error instanceof ApiError && (error.status === 401 || error.status === 422)) return { ok: false, error: "invalid" };
      reportApiError(error);
      return { ok: false, error: "invalid" };
    }
  };

/** Demo only: sign in as a seeded account (null signs out). */
export const viewAs =
  (userId: string | null): AppThunk<Promise<User | null>> =>
  async (dispatch, getState) => {
    const ok = await attempt(dispatch, "POST", "/demo/view-as", { userId: userId || null });
    return ok ? signedIn(getState()) : null;
  };

export const signOut = (): AppThunk<Promise<boolean>> => (dispatch) => attempt(dispatch, "POST", "/auth/logout");

export const resendVerificationEmail = (): AppThunk<Promise<boolean>> => (dispatch) => attempt(dispatch, "POST", "/auth/email/resend");

export const signUp =
  (input: { firstName: string; lastName: string; email: string; password: string; locale: Locale }): AppThunk<
    Promise<ActionResult<"passwordRules" | "emailTaken" | "invalid">>
  > =>
  async (dispatch) => {
    if (!PASSWORD_RULE(input.password)) return { ok: false, error: "passwordRules" };
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    try {
      await request(dispatch, "POST", "/auth/register", { ...input, tz });
      return { ok: true };
    } catch (error) {
      const code = errorCode(error);
      if (code === "emailTaken") return { ok: false, error: "emailTaken" };
      if (error instanceof ApiError && JSON.stringify(error.body.errors ?? {}).includes("password")) return { ok: false, error: "passwordRules" };
      return { ok: false, error: "invalid" };
    }
  };

export const requestPasswordReset =
  (email: string): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "POST", "/auth/forgot-password", { email });

export const resetPassword =
  (input: { token: string; email: string; password: string }): AppThunk<Promise<ActionResult<"invalidToken" | "passwordRules">>> =>
  async (dispatch) => {
    if (!PASSWORD_RULE(input.password)) return { ok: false, error: "passwordRules" };
    try {
      await request(dispatch, "POST", "/auth/reset-password", input);
      return { ok: true };
    } catch (error) {
      const code = errorCode(error);
      return { ok: false, error: code === "validation" ? "passwordRules" : "invalidToken" };
    }
  };

/** Name, language or timezone of the signed-in user. */
export const updateProfile =
  (changes: { first?: string; last?: string; locale?: Locale; tz?: string }): AppThunk<Promise<boolean>> =>
  (dispatch) =>
    attempt(dispatch, "PATCH", "/me", changes);
