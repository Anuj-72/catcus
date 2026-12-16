import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/dashboard/Workspace";
import { AddMemberForm } from "@/components/projects/AddMemberForm";
import { DeleteProjectForm } from "@/components/projects/DeleteProjectForm";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { RemoveMemberForm } from "@/components/projects/RemoveMemberForm";
import styles from "@/components/projects/Projects.module.css";
import { BackendError, getCurrentUser, type BackendUser } from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import {
  formatDate,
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
    return <Message>Could not load your account. Please try again.</Message>;
  }

  let project: Project;
  let members: Member[];
  try {
    [project, members] = await Promise.all([
      getProject(sessionId, projectId),
      listMembers(sessionId, projectId),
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
    return <Message>Could not load this project. Please try again.</Message>;
  }

  const isAdmin = project.role === "admin";

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
      breadcrumb="Workspace / Projects"
    >
      <header className={styles.pageHead}>
        <Link href="/projects" className={styles.back}>
          ← All projects
        </Link>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{project.name}</h1>
          <span className={styles.roleBadge}>{roleLabel(project.role)}</span>
          <span className={styles.headerLinks}>
            <Link
              href={`/projects/${project.id}/requests`}
              className={styles.taskLink}
            >
              Requests →
            </Link>
            <Link
              href={`/projects/${project.id}/tasks`}
              className={styles.taskLink}
            >
              Tasks →
            </Link>
          </span>
        </div>
        <p className={styles.subtitle}>
          {project.description || "No description yet."}
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          {isAdmin ? (
            <section className={styles.panel} aria-label="Project details">
              <h2 className={styles.panelHeading}>Project details</h2>
              <ProjectForm project={project} />
            </section>
          ) : null}

          <section className={styles.panel} aria-label="Members">
            <h2 className={styles.panelHeading}>Members</h2>
            <p className={styles.hint}>
              Removing a member unassigns their tasks and returns them to
              To-Do.
            </p>

            <ul className={styles.memberList}>
              {members.map((member) => (
                <li key={member.id} className={styles.memberRow}>
                  <span className={styles.memberWho}>
                    <span className={styles.memberName}>
                      {member.user.full_name}
                    </span>
                    <span className={styles.memberEmail}>
                      {member.user.email} · joined{" "}
                      {formatDate(member.joined_at)}
                    </span>
                  </span>
                  <span className={styles.memberActions}>
                    <span className={styles.roleBadge}>
                      {roleLabel(member.role)}
                    </span>
                    {isAdmin && member.role === "team_member" ? (
                      <RemoveMemberForm
                        projectId={project.id}
                        userId={member.user.id}
                        name={member.user.full_name}
                      />
                    ) : null}
                  </span>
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
              <h2 className={styles.panelHeading}>Delete project</h2>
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