/**
 * Minimal client for the Laravel API.
 * Same-origin requests (Next rewrites /api and /sanctum to Laravel): Sanctum session cookie
 * + XSRF token. Errors are thrown as `ApiError` carrying the backend error code.
 */

export interface ApiErrorBody {
  error?: string;
  message?: string;
  errors?: Record<string, string[]> | unknown[];
  fields?: string[];
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiErrorBody,
  ) {
    super(body.error ?? body.message ?? `HTTP ${status}`);
  }

  /** Domain error code (`needs_reviews`, `emailTaken`…), or `validation` / `network` / `server`. */
  get code(): string {
    if (this.body.error) return this.body.error;
    if (this.status === 422) return "validation";
    if (this.status === 0) return "network";
    if (this.status === 401) return "unauthenticated";
    if (this.status === 403) return "forbidden";
    return "server";
  }
}

/** Fired for unexpected failures so a single listener can show a toast. */
export const API_ERROR_EVENT = "lba:api-error";

const readCookie = (name: string) => {
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
};

let csrfReady: Promise<void> | null = null;
const ensureCsrf = (force = false) => {
  if (force || !csrfReady || !readCookie("XSRF-TOKEN")) {
    csrfReady = fetch("/sanctum/csrf-cookie", { credentials: "same-origin" }).then(() => undefined);
  }
  return csrfReady;
};

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function api<T = unknown>(method: Method, path: string, body?: unknown, retry = true): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  if (method !== "GET") await ensureCsrf();
  const headers: Record<string, string> = { Accept: "application/json", "X-Requested-With": "XMLHttpRequest" };
  const xsrf = readCookie("XSRF-TOKEN");
  if (xsrf) headers["X-XSRF-TOKEN"] = xsrf;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { error: "network" });
  }

  // CSRF token expired (419): refresh it once and replay.
  if (response.status === 419 && retry) {
    await ensureCsrf(true);
    return api<T>(method, path, body, false);
  }
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text.slice(0, 200) };
  }
  if (!response.ok) throw new ApiError(response.status, (data ?? {}) as ApiErrorBody);
  return data as T;
}

/** Report an unexpected error to the global toaster. */
export function reportApiError(error: unknown) {
  if (typeof window === "undefined") return;
  const code = error instanceof ApiError ? error.code : "server";
  window.dispatchEvent(new CustomEvent(API_ERROR_EVENT, { detail: { code } }));
}
