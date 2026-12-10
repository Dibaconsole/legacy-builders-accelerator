import { api, ApiError, reportApiError } from "@/lib/api";
import type { PlatformSnapshot } from "@/model/platform";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import { demoAccountsLoaded, hydrated, snapshotReplaced, type AppThunk, type RootState } from "../store";

type AppDispatch = ThunkDispatch<RootState, unknown, UnknownAction>;

export type ActionResult<E extends string = string> = { ok: true } | { ok: false; error: E };

/*
 * Every API answer carries the refreshed state. Requests are numbered so a slow, older
 * answer never overwrites the state of a newer one (e.g. overlapping autosaves).
 */
let sequence = 0;
let applied = 0;

function applyState(dispatch: AppDispatch, state: PlatformSnapshot | undefined, at: number) {
  if (!state || at < applied) return;
  applied = at;
  dispatch(snapshotReplaced(state));
}

type Method = "POST" | "PUT" | "PATCH" | "DELETE" | "GET";

/** Call the API and apply the returned state. Throws `ApiError`. */
export async function request<T extends object = object>(
  dispatch: AppDispatch,
  method: Method,
  path: string,
  body?: unknown,
): Promise<T & { state?: PlatformSnapshot }> {
  const at = ++sequence;
  try {
    const res = await api<T & { state?: PlatformSnapshot }>(method, path, body);
    applyState(dispatch, res?.state, at);
    return res;
  } catch (error) {
    // Session expired or signed out elsewhere: resynchronise.
    if (error instanceof ApiError && error.status === 401 && !path.startsWith("/auth/")) void dispatch(loadState());
    throw error;
  }
}

/** Fire-and-report: for actions whose failure only needs the generic error toast. */
export async function attempt(dispatch: AppDispatch, method: Method, path: string, body?: unknown): Promise<boolean> {
  try {
    await request(dispatch, method, path, body);
    return true;
  } catch (error) {
    reportApiError(error);
    return false;
  }
}

/** Domain error code of a failed request (or rethrow-and-report unexpected ones). */
export function errorCode(error: unknown): string {
  if (error instanceof ApiError && (error.status === 422 || error.status === 401 || error.status === 403 || error.status === 404))
    return error.code;
  reportApiError(error);
  return "server";
}

/** Initial load (and resync): state visible to the current session. */
export const loadState = (): AppThunk<Promise<boolean>> => async (dispatch) => {
  const at = ++sequence;
  try {
    const res = await api<{ state: PlatformSnapshot; demo: { accounts: PlatformSnapshot["users"] } | null }>("GET", "/state");
    applyState(dispatch, res.state, at);
    dispatch(demoAccountsLoaded(res.demo?.accounts ?? []));
    return true;
  } catch (error) {
    reportApiError(error);
    return false;
  } finally {
    dispatch(hydrated());
  }
};
