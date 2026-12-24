"use server";

import { redirect } from "next/navigation";
import { BackendError, sendJson } from "@/lib/auth/backend";
import { actionCredentials } from "@/lib/auth/credentials";
import { isValidEmail } from "@/lib/auth/validation";
import { MAX_EMAIL_LENGTH, MAX_TITLE_LENGTH } from "@/lib/limits";

/**
 * Server Actions for the projects UI. The browser posts a form here; this runs
 * on the Next.js server, forwards the mutation to the private Django API with
 * the stored session and CSRF token, then redirects. Django still authorizes.
 */

export type ProjectFormState = {
  error?: string;
  name?: string;
  description?: string;
};

export type MemberFormState = { error?: string; email?: string };

const GENERIC = "Something went wrong. Please try again.";
const UNREACHABLE = "Could not reach the server. Please try again.";

function failure(error: unknown, subject: "project" | "member"): string {
  if (!(error instanceof BackendError)) return GENERIC;
  if (error.kind === "unreachable") return UNREACHABLE;
  if (error.kind === "invalid_token") redirect("/api/auth/clear-session");
  if (error.status === 429) {
    return "Too many requests. Wait a moment and try again.";
  }
  if (error.status === 403) {
    return `Only the project Admin can change this ${subject}.`;
  }
  if (error.status === 400) return "Check the details and try again.";
  if (error.status === 404) {
    return subject === "project"
      ? "That project no longer exists."
      : "No CATCUS account uses that email.";
  }
  return GENERIC;
}

function projectIdFrom(formData: FormData): number | null {
  const id = Number(formData.get("projectId"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function createProjectAction(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const values = { name, description };

  if (!name) return { error: "Enter a project name.", ...values };
  if (name.length > MAX_TITLE_LENGTH) {
    return {
      error: `Project names can be ${MAX_TITLE_LENGTH} characters or fewer.`,
      ...values,
    };
  }

  let project: { id: number } | null;
  try {
    project = await sendJson<{ id: number }>(
      "/api/projects",
      "POST",
      sessionId,
      csrfToken,
      values,
    );
  } catch (error) {
    return { error: failure(error, "project"), ...values };
  }
  if (!project) return { error: GENERIC, ...values };

  redirect(`/projects/${project.id}`);
}

export async function updateProjectAction(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = projectIdFrom(formData);
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const values = { name, description };

  if (projectId === null) return { error: GENERIC, ...values };
  if (!name) return { error: "Enter a project name.", ...values };
  if (name.length > MAX_TITLE_LENGTH) {
    return {
      error: `Project names can be ${MAX_TITLE_LENGTH} characters or fewer.`,
      ...values,
    };
  }

  try {
    await sendJson(
      `/api/projects/${projectId}`,
      "PATCH",
      sessionId,
      csrfToken,
      values,
    );
  } catch (error) {
    return { error: failure(error, "project"), ...values };
  }

  redirect(`/projects/${projectId}`);
}

export async function deleteProjectAction(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = projectIdFrom(formData);
  const projectName = String(formData.get("projectName") ?? "");
  const confirmation = String(formData.get("confirm_name") ?? "");

  if (projectId === null) return { error: GENERIC };
  if (confirmation !== projectName) {
    return { error: "The name does not match." };
  }

  try {
    await sendJson(
      `/api/projects/${projectId}`,
      "DELETE",
      sessionId,
      csrfToken,
      { confirm_name: confirmation },
    );
  } catch (error) {
    return { error: failure(error, "project") };
  }

  redirect("/projects");
}

export async function addMemberAction(
  _prevState: MemberFormState,
  formData: FormData,
): Promise<MemberFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = projectIdFrom(formData);
  const email = String(formData.get("email") ?? "").trim();

  if (projectId === null) return { error: GENERIC, email };
  if (!email) return { error: "Enter an email address.", email };
  if (email.length > MAX_EMAIL_LENGTH) {
    return { error: "That email address is too long.", email };
  }
  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address.", email };
  }

  try {
    await sendJson(
      `/api/projects/${projectId}/members`,
      "POST",
      sessionId,
      csrfToken,
      { email },
    );
  } catch (error) {
    if (error instanceof BackendError && error.status === 409) {
      return { error: "That account is already a member.", email };
    }
    return { error: failure(error, "member"), email };
  }

  redirect(`/projects/${projectId}`);
}

export async function removeMemberAction(
  _prevState: MemberFormState,
  formData: FormData,
): Promise<MemberFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = projectIdFrom(formData);
  const userId = String(formData.get("userId") ?? "");

  if (projectId === null || !userId) return { error: GENERIC };

  try {
    await sendJson(
      `/api/projects/${projectId}/members/${userId}`,
      "DELETE",
      sessionId,
      csrfToken,
    );
  } catch (error) {
    return { error: failure(error, "member") };
  }

  redirect(`/projects/${projectId}`);
}