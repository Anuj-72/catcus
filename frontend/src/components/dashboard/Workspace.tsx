import { AccountBar } from "./AccountBar";
import { Sidebar } from "./Sidebar";
import styles from "./Workspace.module.css";

export type WorkspaceSection = "overview" | "projects";

/** The shared signed-in frame: sidebar, account bar and scrolling content. */
export function Workspace({
  name,
  email,
  active,
  breadcrumb,
  children,
}: {
  name: string;
  email: string;
  active: WorkspaceSection;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  return (
    <main className={styles.stage}>
      <div className={styles.frame}>
        <Sidebar name={name} email={email} active={active} />

        <div className={styles.main}>
          <AccountBar breadcrumb={breadcrumb} />
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </main>
  );
}