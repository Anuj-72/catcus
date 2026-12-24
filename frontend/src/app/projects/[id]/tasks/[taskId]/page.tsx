import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/dashboard/Workspace";
import {
  CheckpointForm,
  CheckpointToggle,
} from "@/components/tasks/CheckpointControls";
import { CommentForm } from "@/components/tasks/CommentForm";
import {
  AssignmentForm,
  StatusForm,
} from "@/components/tasks/TaskControls";
import { BackLink } from "@/components/ui/BackLink";
import { Badge } from "@/components/ui/Badge";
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
  type Member,
  type Project,
} from "@/lib/projects/data";
import {
  getTask,
  listCheckpoints,
  listTaskComments,
  type Checkpoint,
  type Task,
  type TaskComment,
  type TaskStatus,
} from "@/lib/tasks/data";

export const metadata: Metadata = { title: "Task" };

function Message({ children }: { children: React.ReactNode }) {
  return <main className={projectStyles.message}>{children}</main>;
}

export default async function TaskPage({
  params,
}: {
  params: Promise<{ id: string; taskId: string }>;
}) {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  const { id, taskId: rawTaskId } = await params;
  const projectId = Number(id);
  const taskId = Number(rawTaskId);
  const base = `/projects/${projectId}/tasks`;

  let user: BackendUser;
  try {
    user = await getCurrentUser(sessionId);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    console.error("task: identity unavailable", error);
    return (
      <Message>
        Could not load your account.{" "}
        <a href={`${base}/${taskId}`}>Try again</a>
      </Message>
    );
  }

  let project: Project;
  let members: Member[];
  let task: Task;
  let checkpoints: Checkpoint[];
  let comments: TaskComment[];
  try {
    [project, members, task, checkpoints, comments] = await Promise.all([
      getProject(sessionId, projectId),
      listMembers(sessionId, projectId),
      getTask(sessionId, taskId),
      listCheckpoints(sessionId, taskId),
      listTaskComments(sessionId, taskId),
    ]);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    if (error instanceof BackendError && error.status === 404) {
      return (
        <Message>
          Task not found, or you are not a member.{" "}
          <Link href={base}>Back to tasks</Link>
        </Message>
      );
    }
    console.error("task: data unavailable", error);
    return (
      <Message>
        Could not load this task.{" "}
        <a href={`${base}/${taskId}`}>Try again</a>
      </Message>
    );
  }

  if (task.project_id !== projectId) {
    return (
      <Message>
        Task not found, or you are not a member.{" "}
        <Link href={base}>Back to tasks</Link>
      </Message>
    );
  }

  const isAdmin = project.role === "admin";
  const isAssignee = task.assignee?.id === user.id;
  const isIssuer = task.issuer.id === user.id;
  const incomplete = task.checkpoints_complete < task.checkpoints_total;
  const teamMembers = members
    .filter((member) => member.role === "team_member")
    .map((member) => member.user);

  const statusActions: {
    label: string;
    status: TaskStatus;
    disabled?: boolean;
  }[] = [];
  if (isAdmin && task.status === "In-Review") {
    statusActions.push({
      label: "Approve and mark Done",
      status: "Done",
      disabled: incomplete,
    });
    statusActions.push({
      label: "Return to In-Progress",
      status: "In-Progress",
    });
  } else if (isAssignee && task.status === "To-Do") {
    statusActions.push({ label: "Start work", status: "In-Progress" });
  } else if (isAssignee && task.status === "In-Progress") {
    statusActions.push({ label: "Submit for review", status: "In-Review" });
  }

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={projectStyles.pageHead}>
        <BackLink href={base}>← Tasks</BackLink>
        <div className={projectStyles.titleRow}>
          <h1 className={projectStyles.title} dir="auto">
            {task.title}
          </h1>
          <Badge align="start">{task.status}</Badge>
        </div>
        <p className={styles.detailMeta} dir="auto">
          Assigned to {task.assignee?.full_name ?? "Unassigned"} · Issued by{" "}
          {task.issuer.full_name} · {formatDate(task.created_at)}
        </p>
      </header>

      <div className={projectStyles.layout}>
        <div className={projectStyles.mainColumn}>
          <section
            className={projectStyles.panel}
            aria-label="Task description"
          >
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Description</h2>
            </div>
            <p className={styles.description} dir="auto">
              {task.description || "No description."}
            </p>
          </section>

          <section className={projectStyles.panel} aria-label="Checkpoints">
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Checkpoints</h2>
              <span className={styles.checkpointSummary}>
                {task.checkpoints_total > 0 ? (
                  <span className={styles.meter} aria-hidden="true">
                    {Array.from(
                      { length: task.checkpoints_total },
                      (_, index) => (
                        <span
                          key={index}
                          className={`${styles.meterDot} ${
                            index < task.checkpoints_complete
                              ? styles.meterOn
                              : ""
                          }`}
                        />
                      ),
                    )}
                  </span>
                ) : null}
                {formatCount(task.checkpoints_complete)} of {formatCount(task.checkpoints_total)} complete
              </span>
            </div>
            <p className={projectStyles.hint}>
              The issuer defines them; the assignee completes them.
            </p>

            {checkpoints.length === 0 ? (
              <p className={projectStyles.empty}>No checkpoints yet.</p>
            ) : (
              <ul className={styles.checkpointList}>
                {checkpoints.map((checkpoint) => (
                  <li key={checkpoint.id} className={styles.checkpointRow}>
                    <span
                      className={`${styles.checkpointTitle} ${
                        checkpoint.is_complete ? styles.complete : ""
                      }`}
                      dir="auto"
                    >
                      {checkpoint.position}. {checkpoint.title}
                    </span>
                    {isAssignee ? (
                      <CheckpointToggle
                        projectId={project.id}
                        taskId={task.id}
                        checkpoint={checkpoint}
                      />
                    ) : checkpoint.is_complete ? (
                      <span className={styles.checkpointDone}>Complete</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}

            {isIssuer ? (
              task.checkpoints_total >= 5 ? (
                <p className={projectStyles.hint}>
                  Five checkpoints is the limit for a task.
                </p>
              ) : (
                <CheckpointForm projectId={project.id} taskId={task.id} />
              )
            ) : null}
          </section>

          <section className={projectStyles.panel} aria-label="Task comments">
            <div className={projectStyles.panelHeader}>
              <h2 className={projectStyles.panelHeading}>Comments</h2>
              <span className={projectStyles.panelMeta}>
                {formatCount(comments.length)} {comments.length === 1 ? "comment" : "comments"}
              </span>
            </div>
            {comments.length === 0 ? (
              <p className={projectStyles.empty}>No comments yet.</p>
            ) : (
              <ul className={styles.commentList}>
                {comments.map((comment) => (
                  <li key={comment.id} className={styles.comment}>
                    <span className={styles.commentHead}>
                      <span className={styles.commentAvatar} aria-hidden="true">
                        {initialsFor(
                          comment.author.full_name,
                          comment.author.email,
                        )}
                      </span>
                      <span className={styles.commentMeta} dir="auto">
                        {comment.author.full_name} ·{" "}
                        {formatDate(comment.created_at)}
                      </span>
                    </span>
                    <span className={styles.commentBody} dir="auto">
                      {comment.body}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <CommentForm projectId={project.id} taskId={task.id} />
          </section>
        </div>

        {isAdmin || isAssignee ? (
          <aside className={projectStyles.sideColumn}>
            {isAdmin ? (
              <section
                className={projectStyles.panel}
                aria-label="Assignment"
              >
                <div className={projectStyles.panelHeader}>
                  <h2 className={projectStyles.panelHeading}>Assignment</h2>
                </div>
                <p className={projectStyles.hint}>
                  Only Team Members can be assigned. Unassigning returns the
                  task to To-Do.
                </p>
                <AssignmentForm
                  projectId={project.id}
                  taskId={task.id}
                  assigneeId={task.assignee?.id ?? null}
                  teamMembers={teamMembers}
                />
              </section>
            ) : null}

            {statusActions.length > 0 ? (
              <section className={projectStyles.panel} aria-label="Task status">
                <div className={projectStyles.panelHeader}>
                  <h2 className={projectStyles.panelHeading}>Status</h2>
                </div>
                {isAdmin && task.status === "In-Review" && incomplete ? (
                  <p className={projectStyles.hint}>
                    Every checkpoint must be complete before Done.
                  </p>
                ) : null}
                <StatusForm
                  projectId={project.id}
                  taskId={task.id}
                  actions={statusActions}
                />
              </section>
            ) : isAssignee && task.status === "In-Review" ? (
              <section className={projectStyles.panel} aria-label="Task status">
                <div className={projectStyles.panelHeader}>
                  <h2 className={projectStyles.panelHeading}>Status</h2>
                </div>
                <p className={projectStyles.hint}>
                  Waiting for the Admin to review this task.
                </p>
              </section>
            ) : null}
          </aside>
        ) : null}
      </div>
    </Workspace>
  );
}