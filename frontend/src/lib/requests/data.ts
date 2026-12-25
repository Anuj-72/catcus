/**
 * Server-loaded Task Request data. Django is the authority for membership,
 * roles and every review transition; these reads only shape its responses.
 */

import { BackendError, getJson } from "@/lib/auth/backend";
import { fetchAll } from "@/lib/projects/data";
import type { TaskUser } from "@/lib/tasks/data";

export const REQUEST_STATUSES = [
  "open",
  "changes requested",
  "accepted",
  "rejected",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type TaskRequest = {
  id: number;
  project_id: number;
  requester: TaskUser;
  title: string;
  description: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
};

export type RequestComment = {
  id: number;
  task_request_id: number;
  author: TaskUser;
  parent_id: number | null;
  body: string;
  created_at: string;
};

export type CommentNode = RequestComment & { replies: CommentNode[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isRequestStatus(value: unknown): value is RequestStatus {
  return REQUEST_STATUSES.includes(value as RequestStatus);
}

export function statusLabel(status: RequestStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function listTaskRequests(
  sessionId: string,
  projectId: number,
  status?: RequestStatus,
  requesterId?: string,
): Promise<TaskRequest[]> {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (requesterId) params.set("requester_id", requesterId);
  const query = params.toString();
  return fetchAll<TaskRequest>(
    `/api/projects/${projectId}/task-requests${query ? `?${query}` : ""}`,
    sessionId,
  );
}

export async function getTaskRequest(
  sessionId: string,
  requestId: number,
): Promise<TaskRequest> {
  const body = await getJson<unknown>(
    `/api/task-requests/${requestId}`,
    sessionId,
  );
  if (!isRecord(body) || typeof body.id !== "number") {
    throw new BackendError("invalid_response");
  }
  return body as TaskRequest;
}

export function listRequestComments(
  sessionId: string,
  requestId: number,
): Promise<RequestComment[]> {
  return fetchAll<RequestComment>(
    `/api/task-requests/${requestId}/comments`,
    sessionId,
  );
}

/** Comments arrive oldest first, so a reply always follows its parent. */
export function commentThreads(comments: RequestComment[]): CommentNode[] {
  const nodes = new Map<number, CommentNode>(
    comments.map((comment) => [comment.id, { ...comment, replies: [] }]),
  );
  const roots: CommentNode[] = [];
  for (const comment of comments) {
    const node = nodes.get(comment.id)!;
    const parent = comment.parent_id === null ? undefined : nodes.get(comment.parent_id);
    (parent ? parent.replies : roots).push(node);
  }
  return roots;
}