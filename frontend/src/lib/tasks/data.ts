/**
 * Server-loaded task data. Django is the authority for membership, roles and
 * every task transition; these reads only shape its responses for the UI.
 */

import { BackendError, getJson } from "@/lib/auth/backend";
import { fetchAll } from "@/lib/projects/data";

export const TASK_STATUSES = [
  "To-Do",
  "In-Progress",
  "In-Review",
  "Done",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TaskUser = {
  id: string;
  email: string;
  full_name: string;
};

export type Task = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  status: TaskStatus;
  assignee: TaskUser | null;
  issuer: TaskUser;
  source_tr_id: number | null;
  checkpoints_complete: number;
  checkpoints_total: number;
  created_at: string;
  updated_at: string;
};

export type TaskComment = {
  id: number;
  task_id: number;
  author: TaskUser;
  body: string;
  created_at: string;
};

export type Checkpoint = {
  id: number;
  task_id: number;
  title: string;
  is_complete: boolean;
  position: number;
};

export type TaskFilters = {
  status?: TaskStatus;
  assigneeId?: string;
  unassigned?: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isTaskStatus(value: unknown): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

export function listTasks(
  sessionId: string,
  projectId: number,
  filters: TaskFilters = {},
): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.assigneeId) params.set("assignee_id", filters.assigneeId);
  if (filters.unassigned) params.set("unassigned", "true");
  const query = params.toString();
  return fetchAll<Task>(
    `/api/projects/${projectId}/tasks${query ? `?${query}` : ""}`,
    sessionId,
  );
}

export async function getTask(
  sessionId: string,
  taskId: number,
): Promise<Task> {
  const body = await getJson<unknown>(`/api/tasks/${taskId}`, sessionId);
  if (!isRecord(body) || typeof body.id !== "number") {
    throw new BackendError("invalid_response");
  }
  return body as Task;
}

export function listTaskComments(
  sessionId: string,
  taskId: number,
): Promise<TaskComment[]> {
  return fetchAll<TaskComment>(`/api/tasks/${taskId}/comments`, sessionId);
}

export async function listCheckpoints(
  sessionId: string,
  taskId: number,
): Promise<Checkpoint[]> {
  const body = await getJson<unknown>(
    `/api/tasks/${taskId}/checkpoints`,
    sessionId,
  );
  if (!Array.isArray(body)) {
    throw new BackendError("invalid_response");
  }
  return body as Checkpoint[];
}