import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MascotEmpty } from "@/components/dashboard/MascotEmpty";
import { Arrow } from "@/components/ui/Arrow";
import { Workspace } from "@/components/dashboard/Workspace";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Badge } from "@/components/ui/Badge";
import styles from "@/components/projects/Projects.module.css";
import { BackendError, getCurrentUser, type BackendUser } from "@/lib/auth/backend";
import { formatCount } from "@/lib/format";
import { readSessionToken } from "@/lib/auth/session";
import { initialsFor } from "@/lib/auth/user";
import {
  listProjects,
  roleLabel,
  type Project,
} from "@/lib/projects/data";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  let user: BackendUser;
  let projects: Project[];
  try {
    [user, projects] = await Promise.all([
      getCurrentUser(sessionId),
      listProjects(sessionId),
    ]);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      redirect("/api/auth/clear-session");
    }

    console.error("projects: data unavailable", error);
    return (
      <main className={styles.message}>
        Could not load your projects.{" "}
        <Link href="/projects">Try again</Link>
      </main>
    );
  }

  return (
    <Workspace
      name={user.full_name}
      email={user.email}
      active="projects"
    >
      <header className={styles.pageHead}>
        <h1 className={styles.title}>Projects</h1>
        <p className={styles.subtitle}>
          Every project you belong to. Creating one makes you its Admin.
        </p>
      </header>

      <div className={styles.layout}>
        <section className={styles.projectsColumn} aria-label="Your projects">
          <div className={styles.listHeader}>
            <h2 className={styles.listHeading}>Your projects</h2>
            <span className={styles.listCount}>
              {formatCount(projects.length)} {projects.length === 1 ? "project" : "projects"}
            </span>
          </div>
          {projects.length === 0 ? (
            <MascotEmpty
              sentence="You are not a member of any project yet. Create one to start tending your bed."
              action={{ href: "#new-project", label: "Create a project" }}
            />
          ) : (
            <ul className={styles.projectList}>
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={styles.projectRow}
                  >
                    <span className={styles.monogram} aria-hidden="true">
                      {initialsFor(project.name, "")}
                    </span>
                    <span className={styles.projectText}>
                      <span className={styles.projectName} dir="auto">
                        {project.name}
                      </span>
                      <span className={styles.projectDescription} dir="auto">
                        {project.description || "No description"}
                      </span>
                    </span>
                    <span className={styles.projectMeta}>
                      <Badge>{roleLabel(project.role)}</Badge>
                      <span className={styles.rowArrow} aria-hidden="true">
                        <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className={styles.sideColumn}>
          <section
            id="new-project"
            className={styles.panel}
            aria-label="New project"
          >
            <div className={styles.panelHeader}>
              <h2 className={styles.panelHeading}>New project</h2>
            </div>
            <ProjectForm />
          </section>
        </aside>
      </div>
    </Workspace>
  );
}