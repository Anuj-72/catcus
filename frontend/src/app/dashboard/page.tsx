import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MascotEmpty } from "@/components/dashboard/MascotEmpty";
import { PipelineStrip } from "@/components/dashboard/PipelineStrip";
import { Workspace } from "@/components/dashboard/Workspace";
import { Badge } from "@/components/ui/Badge";
import { BackendError, getCurrentUser } from "@/lib/auth/backend";
import { readSessionToken } from "@/lib/auth/session";
import { loadDashboard } from "@/lib/dashboard/data";
import { formatCount } from "@/lib/format";
import { roleLabel } from "@/lib/projects/data";
import styles from "./Dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const sessionId = await readSessionToken();
  if (!sessionId) redirect("/login");

  let user: Awaited<ReturnType<typeof getCurrentUser>>;
  let data: Awaited<ReturnType<typeof loadDashboard>>;

  try {
    user = await getCurrentUser(sessionId);
    // Django is the authority: an ended session or deleted user fails here.
    data = await loadDashboard(sessionId, user.id);
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      // Server Components cannot delete cookies; this route handler can.
      redirect("/api/auth/clear-session");
    }

    console.error("dashboard: data unavailable", error);
    return (
      <main className={styles.message}>
        Could not load your dashboard.{" "}
        <Link href="/dashboard">Try again</Link>
      </main>
    );
  }

  const { queue, projects, projectCount, emptyAction } = data;

  return (
    <Workspace name={user.full_name} email={user.email} active="overview">
      <header className={styles.pageHead}>
        <h1 className={styles.title}>Your work, at a glance.</h1>
        <p className={styles.subtitle}>
          What needs you right now, across every project you belong to.
        </p>
      </header>

      <section className={styles.queuePanel} aria-label="Needs you">
        <div className={styles.queueHead}>
          <h2 className={styles.queueTitle}>Needs you</h2>
          <span className={styles.queueCount}>
            {formatCount(queue.length)}{" "}
            {queue.length === 1 ? "item" : "items"}
          </span>
        </div>

        {queue.length === 0 ? (
          <MascotEmpty
            sentence="Nothing is waiting on you right now. Pick up where your projects left off."
            action={emptyAction}
          />
        ) : (
          <ul className={styles.queueList}>
            {queue.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className={styles.queueRow}>
                  <span className={styles.queueText}>
                    <span className={styles.queueTitleText} dir="auto">
                      {item.title}
                    </span>
                    <span className={styles.queueMeta}>
                      <span className={styles.queueProject} dir="auto">
                        {item.projectName}
                      </span>
                      <span className={styles.queueReason}>{item.reason}</span>
                    </span>
                  </span>
                  <span className={styles.queueAction} aria-hidden="true">
                    {item.action}
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.projectsSection} aria-label="Your projects">
        <div className={styles.projectsHead}>
          <h2 className={styles.projectsTitle}>Your projects</h2>
          <span className={styles.projectsCount}>
            {formatCount(projectCount)}{" "}
            {projectCount === 1 ? "project" : "projects"}
          </span>
        </div>

        {projects.length === 0 ? (
          <MascotEmpty
            sentence="You are not a member of any project yet. Create one to start tending your bed."
            action={emptyAction}
          />
        ) : (
          <ul className={styles.projectGrid}>
            {projects.map((project) => (
              <li key={project.id} className={styles.projectCard}>
                <div className={styles.projectTop}>
                  <h3 className={styles.projectName} dir="auto">
                    <Link
                      href={`/projects/${project.id}`}
                      className={styles.projectLink}
                    >
                      {project.name}
                    </Link>
                  </h3>
                  <Badge align="start">{roleLabel(project.role)}</Badge>
                </div>
                <p className={styles.projectDescription} dir="auto">
                  {project.description || "No description yet."}
                </p>
                <PipelineStrip projectId={project.id} counts={project.counts} />
                <div className={styles.projectFoot}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={styles.projectOpen}
                  >
                    Open project <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}

        {projectCount > projects.length ? (
          <Link href="/projects" className={styles.viewAll}>
            View all projects <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </section>
    </Workspace>
  );
}
