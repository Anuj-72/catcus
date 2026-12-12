import { cookies } from "next/headers";

/**
 * The browser-facing cookies are the Django session and CSRF values. Both are
 * HttpOnly on the Next.js origin; only Server Actions and Server Components
 * read them and forward them to the private Django API.
 */

export const SESSION_COOKIE = "sessionid";
export const CSRF_COOKIE = "csrftoken";

export function authCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function createSession(
  sessionId: string,
  sessionMaxAge: number,
  csrfToken: string,
  csrfMaxAge: number,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    sessionId,
    authCookieOptions(sessionMaxAge),
  );
  cookieStore.set(CSRF_COOKIE, csrfToken, authCookieOptions(csrfMaxAge));
}

/** Raw session value. Unverified; Django is the authority. */
export async function readSessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export async function readCsrfToken(): Promise<string | null> {
  return (await cookies()).get(CSRF_COOKIE)?.value ?? null;
}

/** Server Actions and Route Handlers only; Server Components cannot mutate cookies. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(CSRF_COOKIE);
}
