"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BackendError, sendJson } from "@/lib/auth/backend";
import { actionCredentials } from "@/lib/auth/credentials";
import { MAX_TITLE_LENGTH } from "@/lib/limits";

/**
 * Server Actions for the Task Request UI. The browser posts a form here; this
 * runs on the Next.js server, forwards the mutation to the private Django API
 * with the stored session and CSRF token, then revalidates. Django still
 * authorizes every action and transition.
 */

export type RequestFormState = { error?: string };

const GENERIC = "Something went wrong. Please try again.";
const UNREACHABLE = "Could not reach the server. Please try again.";

function numberFrom(formData: FormData, key: string): number | null {
  const value = Number(formData.get(key));
  return Number.isInteger(value) && value > 0 ? value : null;
}

function failure(error: unknown): string {
  if (!(error instanceof BackendError)) return GENERIC;
  if (error.kind === "unreachable") return UNREACHABLE;
  if (error.kind === "invalid_token") redirect("/api/auth/clear-session");
  if (error.status === 429) {
    return "Too many requests. Wait a moment and try again.";
  }
  if (error.status === 403) return "You do not have permission to do that.";
  if (error.status === 400) return "That request cannot change now.";
  if (error.status === 404) return "That request no longer exists.";
  return GENERIC;
}

function refresh(projectId: number, requestId: number) {
  revalidatePath(`/projects/${projectId}/requests`);
  revalidatePath(`/projects/${projectId}/requests/${requestId}`);
}

export async function submitRequestAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const comment = String(formData.get("comment") ?? "").trim();

  if (projectId === null) return { error: GENERIC };
  if (!title) return { error: "Enter a request title." };
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      error: `Request titles can be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }
  if (!description) return { error: "Describe the request." };

  let request: { id: number } | null;
  try {
    request = await sendJson<{ id: number }>(
      `/api/projects/${projectId}/task-requests`,
      "POST",
      sessionId,
      csrfToken,
      // Django rejects a blank `comment`; omit the optional field instead.
      { title, description, ...(comment ? { comment } : {}) },
    );
  } catch (error) {
    return { error: failure(error) };
  }
  if (!request) return { error: GENERIC };

  revalidatePath(`/projects/${projectId}/requests`);
  redirect(`/projects/${projectId}/requests/${request.id}`);
}

export async function updateRequestAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const requestId = numberFrom(formData, "requestId");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (projectId === null || requestId === null) return { error: GENERIC };
  if (!title) return { error: "Enter a request title." };
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      error: `Request titles can be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }
  if (!description) return { error: "Describe the request." };

  try {
    await sendJson(
      `/api/task-requests/${requestId}`,
      "PATCH",
      sessionId,
      csrfToken,
      { title, description },
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, requestId);
  return {};
}

export async function resubmitRequestAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const requestId = numberFrom(formData, "requestId");
  if (projectId === null || requestId === null) return { error: GENERIC };

  try {
    await sendJson(
      `/api/task-requests/${requestId}/resubmit`,
      "POST",
      sessionId,
      csrfToken,
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, requestId);
  return {};
}

/** Request changes, reject and accept share one Admin form. */
export async function reviewRequestAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const requestId = numberFrom(formData, "requestId");
  const intent = String(formData.get("intent") ?? "");
  const comment = String(formData.get("comment") ?? "").trim();

  if (projectId === null || requestId === null) return { error: GENERIC };
  if (intent === "request-changes" && !comment) {
    return { error: "Explain what the requester should change." };
  }
  if (!["request-changes", "reject", "accept"].includes(intent)) {
    return { error: GENERIC };
  }

  if (intent === "accept") {
    let task: { id: number } | null;
    try {
      task = await sendJson<{ id: number }>(
        `/api/task-requests/${requestId}/accept`,
        "POST",
        sessionId,
        csrfToken,
      );
    } catch (error) {
      return { error: failure(error) };
    }
    if (!task) return { error: GENERIC };
    refresh(projectId, requestId);
    revalidatePath(`/projects/${projectId}/tasks`);
    redirect(`/projects/${projectId}/tasks/${task.id}`);
  }

  try {
    await sendJson(
      `/api/task-requests/${requestId}/${intent}`,
      "POST",
      sessionId,
      csrfToken,
      { comment },
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, requestId);
  return {};
}

export async function addRequestCommentAction(
  _prevState: RequestFormState,
  formData: FormData,
): Promise<RequestFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const requestId = numberFrom(formData, "requestId");
  const body = String(formData.get("body") ?? "").trim();
  const parentId = numberFrom(formData, "parentId");

  if (projectId === null || requestId === null) return { error: GENERIC };
  if (!body) return { error: "Write a comment first." };

  try {
    await sendJson(
      `/api/task-requests/${requestId}/comments`,
      "POST",
      sessionId,
      csrfToken,
      { body, parent_id: parentId },
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, requestId);
  return {};
}