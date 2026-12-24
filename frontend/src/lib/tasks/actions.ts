"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BackendError, sendJson } from "@/lib/auth/backend";
import { actionCredentials } from "@/lib/auth/credentials";
import { MAX_TITLE_LENGTH } from "@/lib/limits";

/**
 * Server Actions for the task UI. The browser posts a form here; this runs on
 * the Next.js server, forwards the mutation to the private Django API with the
 * stored session and CSRF token, then revalidates the task screens. Django
 * still authorizes every field and transition.
 */

export type TaskFormState = { error?: string };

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
  if (error.status === 400) return "That change is not allowed right now.";
  if (error.status === 404) return "That task no longer exists.";
  return GENERIC;
}

function refresh(projectId: number, taskId: number) {
  revalidatePath(`/projects/${projectId}/tasks`);
  revalidatePath(`/projects/${projectId}/tasks/${taskId}`);
}

export async function createTaskAction(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const assigneeId = String(formData.get("assignee_id") ?? "");

  if (projectId === null) return { error: GENERIC };
  if (!title) return { error: "Enter a task title." };
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      error: `Task titles can be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }

  let task: { id: number } | null;
  try {
    task = await sendJson<{ id: number }>(
      `/api/projects/${projectId}/tasks`,
      "POST",
      sessionId,
      csrfToken,
      { title, description, assignee_id: assigneeId || null },
    );
  } catch (error) {
    return { error: failure(error) };
  }
  if (!task) return { error: GENERIC };

  revalidatePath(`/projects/${projectId}/tasks`);
  redirect(`/projects/${projectId}/tasks/${task.id}`);
}

/** Assignment and status controls share one partial PATCH. */
export async function updateTaskAction(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const taskId = numberFrom(formData, "taskId");
  if (projectId === null || taskId === null) return { error: GENERIC };

  const body: Record<string, unknown> = {};
  if (formData.has("assignee_id")) {
    body.assignee_id = String(formData.get("assignee_id")) || null;
  }
  if (formData.has("status")) body.status = String(formData.get("status"));
  if (Object.keys(body).length === 0) return { error: GENERIC };

  try {
    await sendJson(`/api/tasks/${taskId}`, "PATCH", sessionId, csrfToken, body);
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, taskId);
  return {};
}

export async function addCheckpointAction(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const taskId = numberFrom(formData, "taskId");
  const title = String(formData.get("title") ?? "").trim();

  if (projectId === null || taskId === null) return { error: GENERIC };
  if (!title) return { error: "Enter a checkpoint." };
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      error: `Checkpoints can be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }

  try {
    await sendJson(
      `/api/tasks/${taskId}/checkpoints`,
      "POST",
      sessionId,
      csrfToken,
      { title },
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, taskId);
  return {};
}

export async function updateCheckpointAction(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const taskId = numberFrom(formData, "taskId");
  const checkpointId = numberFrom(formData, "checkpointId");
  if (projectId === null || taskId === null || checkpointId === null) {
    return { error: GENERIC };
  }

  try {
    await sendJson(
      `/api/checkpoints/${checkpointId}`,
      "PATCH",
      sessionId,
      csrfToken,
      { is_complete: formData.get("is_complete") === "true" },
    );
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, taskId);
  return {};
}

export async function addCommentAction(
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const { sessionId, csrfToken } = await actionCredentials();
  const projectId = numberFrom(formData, "projectId");
  const taskId = numberFrom(formData, "taskId");
  const body = String(formData.get("body") ?? "").trim();

  if (projectId === null || taskId === null) return { error: GENERIC };
  if (!body) return { error: "Write a comment first." };

  try {
    await sendJson(`/api/tasks/${taskId}/comments`, "POST", sessionId, csrfToken, {
      body,
    });
  } catch (error) {
    return { error: failure(error) };
  }

  refresh(projectId, taskId);
  return {};
}