import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PipelineStrip } from "@/components/dashboard/PipelineStrip";
import { Workspace } from "@/components/dashboard/Workspace";
import { AddMemberForm } from "@/components/projects/AddMemberForm";
import { DeleteProjectForm } from "@/components/projects/DeleteProjectForm";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { RemoveMemberForm } from "@/components/projects/RemoveMemberForm";
import { Arrow } from "@/components/ui/Arrow";
import { BackLink } from "@/components/ui/BackLink";
import { Badge } from "@/components/ui/Badge";
import styles from "@/components/projects/Projects.module.css";
import { BackendError, getCurrentUser, type BackendUser } from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import { initialsFor } from "@/lib/auth/user";
import { formatCount, formatDate } from "@/lib/format";
import { listTasks, pipelineCounts, type Task } from "@/lib/tasks/data";
import {
  getProject,
  listMembers,
  roleLabel,
  type Member,
  type Project,
} from "@/lib/projects/data";

export const metadata: Metadata = { title: "Project" };

function Message({ children }: { children: React.ReactNode }) {
  return <main className={styles.message}>{children}</main>;
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  const { id } = await params;
  const projectId = Number(id);

  let user: BackendUser;
  try {
    user = await getCurrentUser(sessionId);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }
    console.error("project: identity unavailable", error);
    return (
      <Message>
        Could not load your account.{" "}
        <a href={`/projects/${projectId}`}>Try again</a>
      </Message>
    );
  }

  let project: Project;
  let members: Member[];
  let tasks: Task[];
  try {
    [project, members, tasks] = await Promise.all([
      getProject(sessionId, projectId),
      listMembers(sessionId, projectId),
      listTasks(sessionId, projectId),
    ]);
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
    console.error("project: data unavailable", error);
    return (
      <Message>
        Could not load this project.{" "}
        <a href={`/projects/${projectId}`}>Try again</a>
      </Message>
    );
  }

  const isAdmin = project.role === "admin";
  const counts = pipelineCounts(tasks);

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={styles.pageHead}>
        <BackLink href="/projects">All projects</BackLink>
        <div className={styles.titleRow}>
          <h1 className={styles.title} dir="auto">
            {project.name}
          </h1>
          <Badge align="start">{roleLabel(project.role)}</Badge>
          <span className={styles.headerLinks}>
            <Link
              href={`/projects/${project.id}/requests`}
              className={styles.taskLink}
            >
              Requests
              <Arrow />
            </Link>
            <Link
              href={`/projects/${project.id}/tasks`}
              className={`${styles.taskLink} ${styles.taskLinkPrimary}`}
            >
              Tasks
              <Arrow />
            </Link>
          </span>
        </div>
        <p className={styles.subtitle} dir="auto">
          {project.description || "No description yet."}
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <section className={styles.panel} aria-label="Task pipeline">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelHeading}>Task pipeline</h2>
              <span className={styles.panelMeta}>
                {formatCount(tasks.length)} {tasks.length === 1 ? "task" : "tasks"}
              </span>
            </div>
            <PipelineStrip projectId={project.id} counts={counts} />
          </section>

          {isAdmin ? (
            <section className={styles.panel} aria-label="Project details">
              <div className={styles.panelHeader}>
                <h2 className={styles.panelHeading}>Project details</h2>
              </div>
              <ProjectForm project={project} />
            </section>
          ) : null}

          <section className={styles.panel} aria-label="Members">
            <div className={styles.panelHeader}>
              <h2 className={styles.panelHeading}>Members</h2>
              <span className={styles.panelMeta}>
                {formatCount(members.length)}{" "}
                {members.length === 1 ? "member" : "members"}
              </span>
            </div>
            <p className={styles.hint}>
              Removing a member unassigns their tasks and returns them to
              To-Do.
            </p>

            <ul className={styles.memberList}>
              {members.map((member) => (
                <li key={member.id} className={styles.memberRow}>
                  <span className={styles.memberAvatar} aria-hidden="true">
                    {initialsFor(member.user.full_name, member.user.email)}
                  </span>
                  <span className={styles.memberWho}>
                    <span className={styles.memberName} dir="auto">
                      {member.user.full_name}
                    </span>
                    <span className={styles.memberEmail} dir="auto">
                      {member.user.email.includes("@") ? (
                        <>
                          {member.user.email.slice(0, member.user.email.lastIndexOf("@"))}
                          <wbr />
                          {member.user.email.slice(member.user.email.lastIndexOf("@"))}
                        </>
                      ) : (
                        member.user.email
                      )}{" "}
                      · joined {formatDate(member.joined_at)}
                    </span>
                  </span>
                  <div className={styles.memberActions}>
                    <Badge>{roleLabel(member.role)}</Badge>
                    {isAdmin && member.role === "team_member" ? (
                      <RemoveMemberForm
                        projectId={project.id}
                        userId={member.user.id}
                        name={member.user.full_name}
                      />
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            {isAdmin ? <AddMemberForm projectId={project.id} /> : null}
          </section>
        </div>

        {isAdmin ? (
          <aside className={styles.sideColumn}>
            <section
              className={`${styles.panel} ${styles.dangerZone}`}
              aria-label="Delete project"
            >
              <div className={styles.panelHeader}>
                <h2 className={styles.panelHeading}>Delete project</h2>
              </div>
              <p className={styles.hint}>
                This permanently removes the project, its memberships, tasks,
                task requests and comments. It cannot be undone.
              </p>
              <DeleteProjectForm project={project} />
            </section>
          </aside>
        ) : null}
      </div>
    </Workspace>
  );
}