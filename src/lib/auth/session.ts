import { cookies } from "next/headers";
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  authCookieOptions,
  verifySessionToken,
  type SessionUser,
} from "./jwt";

export {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  verifySessionToken,
  type SessionUser,
};

/**
 * Store the backend token unchanged. Server Actions only.
 * `maxAgeSeconds` comes from the backend's `expires_in`.
 */
export async function createSession(
  token: string,
  accessMaxAgeSeconds: number,
  refreshToken: string,
  refreshMaxAgeSeconds: number,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    token,
    authCookieOptions(accessMaxAgeSeconds),
  );
  cookieStore.set(
    REFRESH_COOKIE,
    refreshToken,
    authCookieOptions(refreshMaxAgeSeconds),
  );
}

/** Raw cookie value. Unverified: only pass it to the backend or after the proxy. */
export async function readSessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function readRefreshToken(): Promise<string | null> {
  return (await cookies()).get(REFRESH_COOKIE)?.value ?? null;
}

export async function readSession(): Promise<SessionUser | null> {
  const token = await readSessionToken();
  if (!token) return null;
  return verifySessionToken(token);
}

/** Server Actions and Route Handlers only; Server Components cannot mutate cookies. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}