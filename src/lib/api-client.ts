import type { ApiErrorBody, ApiSuccess, FieldError } from "@/types/api";

/**
 * Typed client for doctor-tracker-api.
 *
 * Requests go to the relative `/api/v1/*` path, which next.config.ts rewrites to the
 * backend. The browser therefore treats the API as same-origin and the httpOnly
 * session cookie is sent automatically. No token is ever read or stored in JS.
 */

const API_PREFIX = "/api/v1";

const STATUS_MESSAGES: Record<number, string> = {
  0: "Unable to reach the server. Check your connection and try again.",
  400: "Please check the highlighted fields.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested record could not be found.",
  409: "This action conflicts with existing data.",
  422: "Please check the highlighted fields.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on our side. Please try again.",
};

export class ApiError extends Error {
  readonly status: number;
  readonly errors: FieldError[];

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
  get isForbidden() {
    return this.status === 403;
  }
  get isNotFound() {
    return this.status === 404;
  }
  get isConflict() {
    return this.status === 409;
  }
  get isValidation() {
    return this.status === 400 || this.status === 422;
  }
  get isRateLimited() {
    return this.status === 429;
  }
}

/** Human-readable message for any thrown value. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return STATUS_MESSAGES[500]!;
}

/* ---------- 401 handling ---------- */

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

/** Registered once by AppProviders: clears cached data and redirects to /login. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

/* ---------- Request helpers ---------- */

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

/** Serialises params, dropping empty values so URLs stay clean. */
export function toQueryString(params?: QueryParams): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: QueryParams;
  signal?: AbortSignal;
  /** Login uses this: a 401 there means bad credentials, not an expired session. */
  skipAuthRedirect?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const { method = "GET", body, query, signal, skipAuthRedirect = false } = options;

  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}${toQueryString(query)}`, {
      method,
      signal,
      credentials: "same-origin",
      cache: "no-store",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, STATUS_MESSAGES[0]!);
  }

  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiErrorBody | null;

  if (!response.ok) {
    const errorBody = payload && payload.success === false ? payload : null;
    const status = response.status;
    const fallback = STATUS_MESSAGES[status] ?? STATUS_MESSAGES[status >= 500 ? 500 : 400]!;
    // Never surface raw server internals for 5xx responses.
    const message = status >= 500 ? STATUS_MESSAGES[500]! : (errorBody?.message ?? fallback);
    const apiError = new ApiError(status, message, errorBody?.errors ?? []);

    if (status === 401 && !skipAuthRedirect) onUnauthorized?.();
    throw apiError;
  }

  if (!payload || payload.success !== true) {
    throw new ApiError(response.status, STATUS_MESSAGES[500]!);
  }
  return payload;
}

export const apiClient = {
  get: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
    request<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown, opts?: Pick<RequestOptions, "skipAuthRedirect">) =>
    request<T>(path, { method: "POST", body, ...opts }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: "PATCH", body }),
  delete: <T = undefined>(path: string) => request<T>(path, { method: "DELETE" }),
};
