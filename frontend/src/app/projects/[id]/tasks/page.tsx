import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/dashboard/Workspace";
import { TaskCreateForm } from "@/components/tasks/TaskCreateForm";
import projectStyles from "@/components/projects/Projects.module.css";
import styles from "@/components/tasks/Tasks.module.css";
import {
  BackendError,
  getCurrentUser,
  type BackendUser,
} from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import {
  formatDate,
  getProject,
  listMembers,
  roleLabel,
  type Member,
  type Project,
} from "@/lib/projects/data";
import {
  isTaskStatus,
  listTasks,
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
    return <Message>Could not load your account. Please try again.</Message>;
  }

  let project: Project;
  let members: Member[];
  let tasks: Task[];
  try {
    [project, members] = await Promise.all([
      getProject(sessionId, projectId),
      listMembers(sessionId, projectId),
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
    return <Message>Could not load these tasks. Please try again.</Message>;
  }

  const isAdmin = project.role === "admin";
  const teamMembers = members
    .filter((member) => member.role === "team_member")
    .map((member) => member.user);

  const statusHref = (value?: TaskStatus) =>
    value ? `${base}?status=${encodeURIComponent(value)}` : base;

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
      breadcrumb="Workspace / Projects / Tasks"
    >
      <header className={projectStyles.pageHead}>
        <Link href={`/projects/${projectId}`} className={projectStyles.back}>
          ← {project.name}
        </Link>
        <div className={projectStyles.titleRow}>
          <h1 className={projectStyles.title}>Tasks</h1>
          <span className={projectStyles.roleBadge}>
            {roleLabel(project.role)}
          </span>
        </div>
        <p className={projectStyles.subtitle}>
          Assignees move work to review; the Admin approves Done. Removing a
          member unassigns their tasks and returns them to To-Do.
        </p>
      </header>

      <div className={projectStyles.layout}>
        <div className={projectStyles.mainColumn}>
          <section className={projectStyles.panel} aria-label="Task list">
            <div className={styles.filters} aria-label="Filter tasks">
              <Link
                href={statusHref()}
                className={`${styles.filter} ${
                  status === undefined && !unassigned ? styles.filterActive : ""
                }`}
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
                >
                  {value}
                </Link>
              ))}
              <Link
                href={`${base}?unassigned=1`}
                className={`${styles.filter} ${
                  unassigned ? styles.filterActive : ""
                }`}
              >
                Unassigned
              </Link>
            </div>

            {teamMembers.length > 0 ? (
              <form
                className={styles.assigneeFilter}
                action={base}
                method="get"
              >
                <select
                  name="assignee"
                  aria-label="Filter by assignee"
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
                <button type="submit" className={styles.secondaryButton}>
                  Filter
                </button>
              </form>
            ) : null}

            {tasks.length === 0 ? (
              <p className={projectStyles.empty}>
                No tasks match this filter yet.
              </p>
            ) : (
              <ul className={styles.taskList}>
                {tasks.map((task) => (
                  <li key={task.id}>
                    <Link href={`${base}/${task.id}`} className={styles.taskRow}>
                      <span className={styles.taskText}>
                        <span className={styles.taskTitle}>{task.title}</span>
                        <span className={styles.taskMeta}>
                          <span>
                            {task.assignee?.full_name ?? "Unassigned"}
                          </span>
                          <span>
                            {task.checkpoints_complete}/{task.checkpoints_total}{" "}
                            checkpoints
                          </span>
                          <span>{formatDate(task.created_at)}</span>
                        </span>
                      </span>
                      <span className={styles.statusBadge}>{task.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {isAdmin ? (
          <aside className={projectStyles.sideColumn}>
            <section className={projectStyles.panel} aria-label="New task">
              <h2 className={projectStyles.panelHeading}>New task</h2>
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