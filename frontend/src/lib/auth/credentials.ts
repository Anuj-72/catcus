import { redirect } from "next/navigation";
import { readCsrfToken, readSessionToken } from "@/lib/auth/session";

/** Session and CSRF values a Server Action needs to mutate Django. */
export async function actionCredentials() {
  const [sessionId, csrfToken] = await Promise.all([
    readSessionToken(),
    readCsrfToken(),
  ]);
  if (!sessionId || !csrfToken) redirect("/login");
  return { sessionId, csrfToken };
}