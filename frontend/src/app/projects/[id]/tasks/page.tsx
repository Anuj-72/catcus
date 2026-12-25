import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/dashboard/Workspace";
import { MascotEmpty } from "@/components/dashboard/MascotEmpty";
import { PipelineStrip } from "@/components/dashboard/PipelineStrip";
import { TaskCreateForm } from "@/components/tasks/TaskCreateForm";
import { BackLink } from "@/components/ui/BackLink";
import { Badge } from "@/components/ui/Badge";
import { CactusSpine } from "@/components/ui/CactusSpine";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";
import {
  BackendError,
  getCurrentUser,
  type BackendUser,
} from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import { initialsFor } from "@/lib/auth/user";
import { formatCount, formatDate } from "@/lib/format";
import {
  getProject,
  listMembers,
  roleLabel,
  type Member,
  type Project,
} from "@/lib/projects/data";
import {
  isTaskStatus,
  listTasks,
  pipelineCounts,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from "@/lib/tasks/data";

export const metadata: Metadata = { title: "Tasks" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Message({ children }: { children: React.ReactNode }) {
  return <main className={projectStyles.message}>{children}</main>;
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TasksPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  const { id } = await params;
  const projectId = Number(id);
  const base = `/projects/${projectId}/tasks`;

  const raw = await searchParams;
  const statusParam = single(raw.status);
  const status = isTaskStatus(statusParam) ? statusParam : undefined;
  const assigneeParam = single(raw.assignee);
  const assigneeId =
    assigneeParam && UUID.test(assigneeParam) ? assigneeParam : undefined;
  const unassigned = single(raw.unassigned) === "1";

  let user: BackendUser;
  try {
    user = await getCurrentUser(sessionId);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    console.error("tasks: identity unavailable", error);
    return (
      <Message>
        Could not load your account.{" "}
        <a href={base}>Try again</a>
      </Message>
    );
  }

  let project: Project;
  let members: Member[];
  let tasks: Task[];
  let allTasks: Task[];
  try {
    [project, members, allTasks] = await Promise.all([
      getProject(sessionId, projectId),
      listMembers(sessionId, projectId),
      listTasks(sessionId, projectId),
    ]);
    tasks = await listTasks(sessionId, projectId, {
      status,
      assigneeId,
      unassigned,
    });
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    if (error instanceof BackendError && error.status === 404) {
      return (
        <Message>
          Project not found, or you are not a member.{" "}
          <Link href="/projects">Back to projects</Link>
        </Message>
      );
    }
    console.error("tasks: data unavailable", error);
    return (
      <Message>
        Could not load these tasks.{" "}
        <a href={base}>Try again</a>
      </Message>
    );
  }

  const isAdmin = project.role === "admin";
  const teamMembers = members
    .filter((member) => member.role === "team_member")
    .map((member) => member.user);

  const statusHref = (value?: TaskStatus) =>
    value ? `${base}?status=${encodeURIComponent(value)}` : base;
  const hasFilters = Boolean(status || assigneeId || unassigned);
  const counts = pipelineCounts(allTasks);

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={projectStyles.pageHead}>
        <BackLink href={`/projects/${projectId}`}>← {project.name}</BackLink>
        <div className={projectStyles.titleRow}>
          <h1 className={projectStyles.title}>Tasks</h1>
          <Badge align="start">{roleLabel(project.role)}</Badge>
        </div>
        <p className={projectStyles.subtitle}>
          Assignees move work to review; the Admin approves Done. Removing a
          member unassigns their tasks and returns them to To-Do.
        </p>
      </header>

      <div className={projectStyles.layout}>
        <div className={projectStyles.mainColumn}>
          <section className={projectStyles.panel} aria-label="Task list">
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Task list</h2>
              <span className={projectStyles.panelMeta}>
                {formatCount(tasks.length)} {tasks.length === 1 ? "task" : "tasks"}
              </span>
            </div>
            <PipelineStrip
              projectId={projectId}
              counts={counts}
              active={status}
            />
            <div className={styles.toolbar}>
              <div className={styles.toolbarRow}>
                <div
                  className={styles.filters}
                  role="group"
                  aria-label="Filter tasks"
                >
                  <Link
                    href={statusHref()}
                    className={`${styles.filter} ${
                      status === undefined && !unassigned
                        ? styles.filterActive
                        : ""
                    }`}
                    aria-current={
                      status === undefined && !unassigned ? "page" : undefined
                    }
                  >
                    All
                  </Link>
                  {TASK_STATUSES.map((value) => (
                    <Link
                      key={value}
                      href={statusHref(value)}
                      className={`${styles.filter} ${
                        status === value ? styles.filterActive : ""
                      }`}
                      aria-current={status === value ? "page" : undefined}
                    >
                      {value}
                    </Link>
                  ))}
                  <Link
                    href={`${base}?unassigned=1`}
                    className={`${styles.filter} ${
                      unassigned ? styles.filterActive : ""
                    }`}
                    aria-current={unassigned ? "page" : undefined}
                  >
                    Unassigned
                  </Link>
                  {hasFilters ? (
                    <Link href={base} className={styles.clearFilters}>
                      Clear filters
                    </Link>
                  ) : null}
                </div>

                {teamMembers.length > 0 ? (
                  <form
                    className={styles.assigneeFilter}
                    action={base}
                    method="get"
                  >
                    <label
                      className={styles.filterLabel}
                      htmlFor="task-assignee-filter"
                    >
                      Assignee
                    </label>
                    <select
                      id="task-assignee-filter"
                      name="assignee"
                      className={styles.select}
                      defaultValue={assigneeId ?? ""}
                    >
                      <option value="">Any assignee</option>
                      {teamMembers.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.full_name}
                        </option>
                      ))}
                    </select>
                    <SecondaryButton>Filter</SecondaryButton>
                  </form>
                ) : null}
              </div>
            </div>

            {tasks.length === 0 ? (
              allTasks.length === 0 ? (
                <MascotEmpty
                  sentence="No tasks in this project yet. The Admin defines them with up to five checkpoints."
                  action={
                    isAdmin
                      ? {
                          href: `${base}#new-task`,
                          label: "Create the first task",
                        }
                      : {
                          href: `/projects/${projectId}/requests`,
                          label: "Submit a request",
                        }
                  }
                />
              ) : (
                <MascotEmpty
                  sentence="No tasks match these filters. Clear them to see the whole project."
                  action={{ href: base, label: "Show all tasks" }}
                />
              )
            ) : (
              <ul className={styles.taskList}>
                {tasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`${base}/${task.id}`}
                      className={styles.taskRow}
                    >
                      <span className={styles.taskText}>
                        <span className={styles.taskTitle} dir="auto">
                          {task.title}
                        </span>
                        <span className={styles.taskMeta}>
                          <span>
                            <span
                              className={`${styles.assigneeAvatar} ${
                                task.assignee ? "" : styles.unassignedAvatar
                              }`}
                              aria-hidden="true"
                            >
                              {task.assignee
                                ? initialsFor(
                                    task.assignee.full_name,
                                    task.assignee.email,
                                  )
                                : ""}
                            </span>
                            {task.assignee?.full_name ?? "Unassigned"}
                          </span>
                          <span>
                            <CactusSpine
                              total={task.checkpoints_total}
                              complete={task.checkpoints_complete}
                            />
                            {task.checkpoints_complete}/
                            {task.checkpoints_total} checkpoints
                          </span>
                          <span>{formatDate(task.created_at)}</span>
                        </span>
                      </span>
                      <Badge>{task.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {isAdmin ? (
          <aside className={projectStyles.sideColumn}>
            <section
              id="new-task"
              className={projectStyles.panel}
              aria-label="New task"
            >
              <div className={projectStyles.panelHeader}>
                <h2 className={projectStyles.panelHeading}>New task</h2>
              </div>
              <TaskCreateForm
                projectId={project.id}
                teamMembers={teamMembers}
              />
            </section>
          </aside>
        ) : null}
      </div>
    </Workspace>
  );
}