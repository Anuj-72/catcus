/**
 * Server-only client for the Django/DRF auth API. The browser never calls the
 * backend: Server Components and Server Actions are the only callers, so no
 * CORS setup or public backend URL is needed.
 */

const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000";
/** Generous on purpose: the deployed API and database can both cold-start. */
const REQUEST_TIMEOUT_MS = 15_000;
const DEFAULT_SESSION_MAX_AGE = 604_800;

export type BackendUser = {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
};

export type SessionCredentials = {
  sessionId: string;
  sessionMaxAge: number;
  csrfToken: string;
  csrfMaxAge: number;
};

export type BackendErrorKind =
  | "email_taken"
  | "invalid_credentials"
  | "invalid_token"
  | "unreachable"
  | "invalid_response"
  | "rejected";

export class BackendError extends Error {
  constructor(
    readonly kind: BackendErrorKind,
    readonly status: number | null = null,
  ) {
    super(kind);
    this.name = "BackendError";
  }
}

function backendUrl(path: string): string {
  const base = (process.env.BACKEND_URL ?? DEFAULT_BACKEND_URL).replace(
    /\/+$/,
    "",
  );
  return `${base}${path}`;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Django cookie header, built from the BFF's stored values. */
  cookie?: string;
  /** Echoed as X-CSRFToken on unsafe requests. */
  csrf?: string;
  /** Backend error kind for a 401; login and protected calls differ. */
  unauthorized?: BackendErrorKind;
  /** Backend error kind for a 409; only signup treats it as a taken email. */
  conflict?: BackendErrorKind;
};

async function request(
  path: string,
  options: RequestOptions = {},
): Promise<Response> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (options.cookie) {
    headers.cookie = options.cookie;
  }
  if (options.csrf) {
    headers["x-csrftoken"] = options.csrf;
  }
  // Django requires Origin (or Referer) for CSRF on HTTPS. The API's own
  // origin matches the Host Django checks.
  headers.origin = new URL(backendUrl("/")).origin;

  let response: Response;
  try {
    response = await fetch(backendUrl(path), {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    // Connection refused, DNS failure, timeout: treat as an unavailable API.
    throw new BackendError("unreachable");
  }

  if (response.status === 409) {
    throw new BackendError(options.conflict ?? "rejected", 409);
  }
  if (response.status === 401) {
    throw new BackendError(options.unauthorized ?? "rejected", 401);
  }
  if (!response.ok) throw new BackendError("rejected", response.status);

  return response;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new BackendError("invalid_response", response.status);
  }
}

function parseUser(value: unknown): BackendUser {
  if (value === null || typeof value !== "object") {
    throw new BackendError("invalid_response");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    typeof record.email !== "string" ||
    typeof record.full_name !== "string" ||
    typeof record.created_at !== "string"
  ) {
    throw new BackendError("invalid_response");
  }
  return {
    id: record.id,
    email: record.email,
    full_name: record.full_name,
    created_at: record.created_at,
  };
}

type StoredCookie = { value: string; maxAge?: number };

function parseSetCookies(response: Response): Map<string, StoredCookie> {
  const headers =
    (
      response.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie?.() ?? [];

  const cookies = new Map<string, StoredCookie>();
  for (const header of headers) {
    const [pair, ...attributes] = header.split(";");
    const separator = pair.indexOf("=");
    if (separator < 0) continue;

    const name = pair.slice(0, separator).trim();
    const value = pair.slice(separator + 1).trim();
    let maxAge: number | undefined;

    for (const attribute of attributes) {
      const [key, raw] = attribute.split("=");
      if (key.trim().toLowerCase() !== "max-age" || !raw) continue;
      const parsed = Number(raw.trim());
      if (Number.isFinite(parsed)) maxAge = parsed;
    }

    cookies.set(name, { value, maxAge });
  }
  return cookies;
}

function sessionCredentials(response: Response): SessionCredentials {
  const cookies = parseSetCookies(response);
  const session = cookies.get("sessionid");
  const csrf = cookies.get("csrftoken");
  if (!session?.value || !csrf?.value) {
    throw new BackendError("invalid_response");
  }

  const maxAge =
    session.maxAge !== undefined && session.maxAge > 0
      ? session.maxAge
      : DEFAULT_SESSION_MAX_AGE;

  return {
    sessionId: session.value,
    sessionMaxAge: maxAge,
    csrfToken: csrf.value,
    csrfMaxAge: maxAge,
  };
}

async function fetchCsrfToken(): Promise<string> {
  const response = await request("/api/auth/csrf");
  const body = await readJson(response);
  if (body === null || typeof body !== "object") {
    throw new BackendError("invalid_response");
  }
  const token = (body as Record<string, unknown>).csrf_token;
  if (typeof token !== "string" || !token) {
    throw new BackendError("invalid_response");
  }
  return token;
}

export async function registerUser(input: {
  full_name: string;
  email: string;
  password: string;
}): Promise<{ user: BackendUser; session: SessionCredentials }> {
  const csrf = await fetchCsrfToken();
  const response = await request("/api/auth/register", {
    method: "POST",
    body: input,
    cookie: `csrftoken=${csrf}`,
    csrf,
    conflict: "email_taken",
  });
  return {
    user: parseUser(await readJson(response)),
    session: sessionCredentials(response),
  };
}

export async function authenticateUser(input: {
  email: string;
  password: string;
  remember: boolean;
}): Promise<{ user: BackendUser; session: SessionCredentials }> {
  const csrf = await fetchCsrfToken();
  const response = await request("/api/auth/login", {
    method: "POST",
    body: input,
    cookie: `csrftoken=${csrf}`,
    csrf,
    unauthorized: "invalid_credentials",
  });
  return {
    user: parseUser(await readJson(response)),
    session: sessionCredentials(response),
  };
}

/** Authenticated read on behalf of a Server Component; the session is the authority. */
export async function getJson<T>(path: string, sessionId: string): Promise<T> {
  const response = await request(path, {
    cookie: `sessionid=${sessionId}`,
    unauthorized: "invalid_token",
  });
  return (await readJson(response)) as T;
}

/**
 * Authenticated mutation on behalf of a Server Action, with the stored CSRF
 * token echoed as Django requires. Returns the parsed body, or null for a 204.
 */
export async function sendJson<T>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  sessionId: string,
  csrfToken: string,
  body?: unknown,
): Promise<T | null> {
  const response = await request(path, {
    method,
    body,
    cookie: `sessionid=${sessionId}; csrftoken=${csrfToken}`,
    csrf: csrfToken,
    unauthorized: "invalid_token",
    conflict: "rejected",
  });
  if (response.status === 204) return null;
  return (await readJson(response)) as T;
}

export async function getCurrentUser(
  sessionId: string,
): Promise<BackendUser> {
  const response = await request("/api/auth/me", {
    cookie: `sessionid=${sessionId}`,
    unauthorized: "invalid_token",
  });
  return parseUser(await readJson(response));
}

export async function logout(
  sessionId: string,
  csrfToken: string,
): Promise<void> {
  await request("/api/auth/logout", {
    method: "POST",
    cookie: `sessionid=${sessionId}; csrftoken=${csrfToken}`,
    csrf: csrfToken,
    unauthorized: "invalid_token",
  });
}
