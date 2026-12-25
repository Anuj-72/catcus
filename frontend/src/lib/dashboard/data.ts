/**
 * Server-loaded dashboard data. The "Needs you" queue and the per-project
 * pipeline counts come from the signed-in user's projects, tasks and task
 * requests across every page; nothing here is prototype content.
 */

import {
  listProjects,
  type Project,
  type ProjectRole,
} from "@/lib/projects/data";
import {
  listTaskRequests,
  type TaskRequest,
} from "@/lib/requests/data";
import {
  listTasks,
  pipelineCounts,
  type PipelineCounts,
  type Task,
} from "@/lib/tasks/data";

export type { PipelineCounts };

export type DashboardProject = {
  id: number;
  name: string;
  description: string;
  role: ProjectRole;
  counts: PipelineCounts;
};

export type QueueGroup =
  | "approve"
  | "review"
  | "return"
  | "changes"
  | "in-progress"
  | "todo";

export type QueueItem = {
  key: string;
  title: string;
  projectId: number;
  projectName: string;
  href: string;
  /** Why this item needs the user now, in plain words. */
  reason: string;
  /** Action word at the end of the row. */
  action: string;
  group: QueueGroup;
};

export type QueueAction = { href: string; label: string };

export type DashboardData = {
  queue: QueueItem[];
  projects: DashboardProject[];
  projectCount: number;
  emptyAction: QueueAction;
};

const PROJECTS_SHOWN = 6;

/** Order of the queue: Admin items first, then Member work, oldest first. */
const GROUP_ORDER: QueueGroup[] = [
  "approve",
  "review",
  "return",
  "changes",
  "in-progress",
  "todo",
];

function firstName(user: { full_name: string; email: string }): string {
  const name = user.full_name.trim();
  return name || user.email;
}

function sortOldest(items: QueueRow[]): QueueRow[] {
  return items.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
}

type QueueRow = QueueItem & { updatedAt: string };

function adminRows(
  project: Project,
  tasks: Task[],
  requests: TaskRequest[],
): QueueRow[] {
  const taskBase = `/projects/${project.id}/tasks`;
  const requestBase = `/projects/${project.id}/requests`;
  const rows: QueueRow[] = [];

  for (const task of tasks) {
    const complete = task.checkpoints_complete >= task.checkpoints_total;
    const owner = task.assignee
      ? `${firstName(task.assignee)}'s task`
      : "An unassigned task";

    if (complete) {
      rows.push({
        key: `task-approve-${task.id}`,
        title: task.title,
        projectId: project.id,
        projectName: project.name,
        href: `${taskBase}/${task.id}`,
        reason: `${owner} is waiting on your approval`,
        action: "Review",
        group: "approve",
        updatedAt: task.updated_at,
      });
    } else {
      rows.push({
        key: `task-return-${task.id}`,
        title: task.title,
        projectId: project.id,
        projectName: project.name,
        href: `${taskBase}/${task.id}`,
        reason: `${owner} was submitted with checkpoints still open`,
        action: "Review",
        group: "return",
        updatedAt: task.updated_at,
      });
    }
  }

  for (const request of requests) {
    rows.push({
      key: `request-review-${request.id}`,
      title: request.title,
      projectId: project.id,
      projectName: project.name,
      href: `${requestBase}/${request.id}`,
      reason: `${firstName(request.requester)}'s request needs your review`,
      action: "Review",
      group: "review",
      updatedAt: request.updated_at,
    });
  }

  return rows;
}

function memberRows(
  project: Project,
  changesRequested: TaskRequest[],
  inProgress: Task[],
  todo: Task[],
): QueueRow[] {
  const taskBase = `/projects/${project.id}/tasks`;
  const requestBase = `/projects/${project.id}/requests`;
  const rows: QueueRow[] = [];

  for (const request of changesRequested) {
    rows.push({
      key: `request-changes-${request.id}`,
      title: request.title,
      projectId: project.id,
      projectName: project.name,
      href: `${requestBase}/${request.id}`,
      reason: "Your request was sent back for changes",
      action: "Revise",
      group: "changes",
      updatedAt: request.updated_at,
    });
  }

  for (const task of inProgress) {
    rows.push({
      key: `task-progress-${task.id}`,
      title: task.title,
      projectId: project.id,
      projectName: project.name,
      href: `${taskBase}/${task.id}`,
      reason: "Your task is in progress",
      action: "Continue",
      group: "in-progress",
      updatedAt: task.updated_at,
    });
  }

  for (const task of todo) {
    rows.push({
      key: `task-todo-${task.id}`,
      title: task.title,
      projectId: project.id,
      projectName: project.name,
      href: `${taskBase}/${task.id}`,
      reason: "Your task is ready to start",
      action: "Start",
      group: "todo",
      updatedAt: task.updated_at,
    });
  }

  return rows;
}

function emptyAction(
  projects: Project[],
): QueueAction {
  const admin = projects.find((project) => project.role === "admin");
  if (admin) {
    return {
      href: `/projects/${admin.id}/tasks`,
      label: "Open your tasks",
    };
  }
  const member = projects.find((project) => project.role === "team_member");
  if (member) {
    return {
      href: `/projects/${member.id}/requests`,
      label: "Submit a request",
    };
  }
  return { href: "/projects", label: "Create a project" };
}

export async function loadDashboard(
  sessionId: string,
  userId: string,
): Promise<DashboardData> {
  const projects = await listProjects(sessionId);

  const perProject = await Promise.all(
    projects.map(async (project) => {
      const pipeline = listTasks(sessionId, project.id);
      if (project.role === "admin") {
        const [tasks, inReview, openRequests] = await Promise.all([
          pipeline,
          listTasks(sessionId, project.id, { status: "In-Review" }),
          listTaskRequests(sessionId, project.id, "open"),
        ]);
        return {
          project,
          counts: pipelineCounts(tasks),
          rows: adminRows(project, inReview, openRequests),
        };
      }
      const [tasks, changesRequested, inProgress, todo] = await Promise.all([
        pipeline,
        listTaskRequests(sessionId, project.id, "changes requested", userId),
        listTasks(sessionId, project.id, {
          status: "In-Progress",
          assigneeId: userId,
        }),
        listTasks(sessionId, project.id, {
          status: "To-Do",
          assigneeId: userId,
        }),
      ]);
      return {
        project,
        counts: pipelineCounts(tasks),
        rows: memberRows(project, changesRequested, inProgress, todo),
      };
    }),
  );

  const rows = perProject.flatMap((entry) => entry.rows);
  const queue: QueueItem[] = [];
  for (const group of GROUP_ORDER) {
    for (const row of sortOldest(rows.filter((entry) => entry.group === group))) {
      queue.push({
        key: row.key,
        title: row.title,
        projectId: row.projectId,
        projectName: row.projectName,
        href: row.href,
        reason: row.reason,
        action: row.action,
        group: row.group,
      });
    }
  }

  return {
    queue,
    projects: perProject.slice(0, PROJECTS_SHOWN).map(({ project, counts }) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      role: project.role,
      counts,
    })),
    projectCount: projects.length,
    emptyAction: emptyAction(projects),
  };
}
