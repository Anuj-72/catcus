import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Login" };

/**
 * `/login?state=error` renders the error state without submitting, so it can be
 * previewed without a failed sign-in. Development only; there is no error frame.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const params = await searchParams;
  const initialError =
    process.env.NODE_ENV !== "production" && params?.state === "error";

  return <LoginForm initialError={initialError} />;
}
