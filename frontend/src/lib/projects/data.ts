/**
 * Server-loaded project data. Django is the authority for membership and role;
 * the signed-in user's own role is read from the project payload.
 */

import { BackendError, getJson } from "@/lib/auth/backend";

export type ProjectRole = "admin" | "team_member";

export type Project = {
  id: number;
  name: string;
  description: string;
  role: ProjectRole;
  created_at: string;
  updated_at: string;
};

export type Member = {
  id: number;
  project_id: number;
  user: {
    id: string;
    email: string;
    full_name: string;
    created_at: string;
  };
  role: ProjectRole;
  joined_at: string;
};

type Page<T> = { count: number; results: T[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** A DRF page, validated at the service boundary. */
async function fetchPage<T>(path: string, sessionId: string): Promise<Page<T>> {
  const body = await getJson<unknown>(path, sessionId);
  if (
    !isRecord(body) ||
    typeof body.count !== "number" ||
    !Array.isArray(body.results)
  ) {
    throw new BackendError("invalid_response");
  }
  return { count: body.count, results: body.results as T[] };
}

export async function fetchAll<T>(path: string, sessionId: string): Promise<T[]> {
  const rows: T[] = [];
  const separator = path.includes("?") ? "&" : "?";
  for (let page = 1; ; page += 1) {
    const result = await fetchPage<T>(`${path}${separator}page=${page}`, sessionId);
    rows.push(...result.results);
    if (result.results.length === 0 || rows.length >= result.count) {
      return rows;
    }
  }
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function roleLabel(role: ProjectRole): string {
  return role === "admin" ? "Admin" : "Team Member";
}

export function formatDate(value: string): string {
  return DATE_FORMAT.format(new Date(value));
}

export function listProjects(sessionId: string): Promise<Project[]> {
  return fetchAll<Project>("/api/projects", sessionId);
}

export function listMembers(
  sessionId: string,
  projectId: number,
): Promise<Member[]> {
  return fetchAll<Member>(`/api/projects/${projectId}/members`, sessionId);
}

export async function getProject(
  sessionId: string,
  projectId: number,
): Promise<Project> {
  const body = await getJson<unknown>(
    `/api/projects/${projectId}`,
    sessionId,
  );
  if (!isRecord(body) || typeof body.id !== "number") {
    throw new BackendError("invalid_response");
  }
  return body as Project;
}