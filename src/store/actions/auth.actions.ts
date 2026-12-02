import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { createId, nowIso } from "@/lib/utils";
import type { User } from "@/model/platform";
import { mailQueued } from "../features/communicationsSlice";
import { currentUserChanged, emailVerified, userAdded } from "../features/usersSlice";
import type { AppThunk } from "../store";
import { audit, type ActionResult } from "./shared";

export const PASSWORD_RULE = (pw: string) => pw.length >= 10 && /[A-Za-z]/.test(pw) && /\d/.test(pw);

/** Returns the signed-in user, or an error code. */
export const signIn =
  (email: string, password: string): AppThunk<{ ok: true; user: User } | { ok: false; error: "invalid" }> =>
  (dispatch, getState) => {
    const user = getState().users.list.find((u) => u.email === email.trim().toLowerCase());
    const valid = user && (user.demo ? password === siteConfig.demoPassword : password === user.pw);
    if (!user || !valid) return { ok: false, error: "invalid" };
    dispatch(currentUserChanged(user.id));
    dispatch(audit("auth.signin", user.email));
    return { ok: true, user };
  };

/** Switch identity from the demo toolbar or the demo accounts list. */
export const viewAs =
  (userId: string | null): AppThunk<User | null> =>
  (dispatch, getState) => {
    dispatch(currentUserChanged(userId || null));
    return getState().users.list.find((u) => u.id === userId) ?? null;
  };

export const signOut = (): AppThunk => (dispatch) => {
  dispatch(currentUserChanged(null));
};

export const sendVerificationEmail =
  (user: User): AppThunk =>
  (dispatch) => {
    const fr = user.locale === "fr";
    dispatch(
      mailQueued({
        to: user.email,
        subject: fr ? "Vérifiez votre e-mail Legacy Builders" : "Verify your Legacy Builders email",
        body: fr
          ? "Bienvenue chez Legacy Builders Accelerator. Cliquez ci-dessous pour vérifier votre adresse e-mail."
          : "Welcome to Legacy Builders Accelerator. Click below to verify your email address.",
        at: nowIso(),
        verifyFor: user.id,
      }),
    );
  };

export const signUp =
  (input: { firstName: string; lastName: string; email: string; password: string; locale: Locale }): AppThunk<
    ActionResult<"passwordRules" | "emailTaken">
  > =>
  (dispatch, getState) => {
    const email = input.email.trim().toLowerCase();
    if (!PASSWORD_RULE(input.password)) return { ok: false, error: "passwordRules" };
    if (getState().users.list.some((u) => u.email === email)) return { ok: false, error: "emailTaken" };
    const user: User = {
      id: createId(),
      first: input.firstName.trim(),
      last: input.lastName.trim(),
      email,
      roles: ["applicant"],
      locale: input.locale,
      tz: "Africa/Douala",
      verified: false,
      demo: false,
      pw: input.password,
    };
    dispatch(userAdded(user));
    dispatch(currentUserChanged(user.id));
    dispatch(sendVerificationEmail(user));
    dispatch(audit("user.signup", email));
    return { ok: true };
  };

export const verifyEmail =
  (userId: string): AppThunk =>
  (dispatch) => {
    dispatch(emailVerified(userId));
  };
