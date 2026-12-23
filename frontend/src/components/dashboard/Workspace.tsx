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
  if (sessionId) {
    try {
      projects = await listProjects(sessionId);
    } catch (error) {
      console.error("workspace: projects unavailable", error);
    }
  }

  return (
    <main className={styles.shell}>
      <Sidebar
        name={name}
        email={email}
        active={active}
        projects={projects}
      />
      <div className={styles.column}>
        <div className={styles.content}>{children}</div>
      </div>
    </main>
  );
}
