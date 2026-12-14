/**
 * Server-loaded dashboard data. Every figure comes from the signed-in user's
 * projects, tasks and task requests; nothing here is prototype content.
 */

import { BackendError, getJson } from "@/lib/auth/backend";

export type ProjectSummary = {
  id: number;
  name: string;
  description: string;
  taskCount: number;
  updatedLabel: string;
};

export type TaskRequestSummary = {
  id: number;
  title: string;
  projectName: string;
  statusLabel: string;
  dateLabel: string;
};

export type DashboardData = {
  projectCount: number;
  taskCount: number;
  taskRequestCount: number;
  projects: ProjectSummary[];
  taskRequests: TaskRequestSummary[];
};

type Page<T> = { count: number; results: T[] };

type ProjectRow = {
  id: number;
  name: string;
  description: string;
  updated_at: string;
};

type TaskRequestRow = {
  id: number;
  title: string;
  status: string;
  updated_at: string;
};

const PROJECTS_SHOWN = 3;
const REQUESTS_SHOWN = 3;
const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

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

async function fetchProjects(sessionId: string): Promise<ProjectRow[]> {
  const projects: ProjectRow[] = [];
  for (let page = 1; ; page += 1) {
    const result = await fetchPage<ProjectRow>(
      `/api/projects?page=${page}`,
      sessionId,
    );
    projects.push(...result.results);
    if (result.results.length === 0 || projects.length >= result.count) {
      return projects;
    }
  }
}

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export async function loadDashboard(sessionId: string): Promise<DashboardData> {
  const projects = await fetchProjects(sessionId);

  // Counts come from each project's paginated `count`, so they stay exact
  // beyond the first page. shortcut: 2 requests per project; a workspace with
  // hundreds of projects needs an aggregate endpoint, add one when it does.
  const perProject = await Promise.all(
    projects.map(async (project) => {
      const [tasks, requests] = await Promise.all([
        fetchPage<unknown>(`/api/projects/${project.id}/tasks`, sessionId),
        fetchPage<TaskRequestRow>(
          `/api/projects/${project.id}/task-requests`,
          sessionId,
        ),
      ]);
      return {
        project,
        taskCount: tasks.count,
        requestCount: requests.count,
        requests: requests.results,
      };
    }),
  );

  const taskCounts = new Map(
    perProject.map(({ project, taskCount }) => [project.id, taskCount]),
  );

  const taskRequests = perProject
    .flatMap(({ project, requests }) =>
      requests.map((request) => ({ request, projectName: project.name })),
    )
    .sort((a, b) => b.request.updated_at.localeCompare(a.request.updated_at))
    .slice(0, REQUESTS_SHOWN)
    .map(({ request, projectName }) => ({
      id: request.id,
      title: request.title,
      projectName,
      statusLabel: statusLabel(request.status),
      dateLabel: DATE_FORMAT.format(new Date(request.updated_at)),
    }));

  return {
    projectCount: projects.length,
    taskCount: perProject.reduce((sum, entry) => sum + entry.taskCount, 0),
    taskRequestCount: perProject.reduce(
      (sum, entry) => sum + entry.requestCount,
      0,
    ),
    projects: projects.slice(0, PROJECTS_SHOWN).map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      taskCount: taskCounts.get(project.id) ?? 0,
      updatedLabel: DATE_FORMAT.format(new Date(project.updated_at)),
    })),
    taskRequests,
  };
}