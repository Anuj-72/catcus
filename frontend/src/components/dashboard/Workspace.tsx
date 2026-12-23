import { readSessionToken } from "@/lib/auth/session";
import { listProjects, type Project } from "@/lib/projects/data";
import { Sidebar } from "./Sidebar";
import styles from "./Workspace.module.css";

export type WorkspaceSection = "overview" | "projects";

/** The shared signed-in shell: sage rail, project switcher and fluid content. */
export async function Workspace({
  name,
  email,
  active,
  children,
}: {
  name: string;
  email: string;
  active: WorkspaceSection;
  children: React.ReactNode;
}) {
  const sessionId = await readSessionToken();
  let projects: Project[] = [];
  let projectsError = false;
  if (sessionId) {
    try {
      projects = await listProjects(sessionId);
    } catch (error) {
      projectsError = true;
      console.error("workspace: projects unavailable", error);
    }
  }

  return (
    <main className={styles.shell}>
      <a href="#workspace-content" className={styles.skip}>
        Skip to main content
      </a>
      <Sidebar
        name={name}
        email={email}
        active={active}
        projects={projects}
        projectsError={projectsError}
      />
      <div className={styles.column}>
        <div id="workspace-content" tabIndex={-1} className={styles.content}>
          {children}
        </div>
      </div>
    </main>
  );
}
