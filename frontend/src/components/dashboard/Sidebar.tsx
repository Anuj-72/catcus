import Link from "next/link";
import { initialsFor } from "@/lib/auth/user";
import type { Project } from "@/lib/projects/data";
import { LogoutButton } from "./LogoutButton";
import { ProjectSwitcher } from "./ProjectSwitcher";
import type { WorkspaceSection } from "./Workspace";
import styles from "./Sidebar.module.css";

/**
 * Slim sage rail: wordmark, project switcher, nav, identity and Log out.
 * At <=1024px the same <aside> reflows into a compact top bar.
 */
export function Sidebar({
  name,
  email,
  active,
  projects,
  projectsError = false,
}: {
  name: string;
  email: string;
  active: WorkspaceSection;
  projects: Project[];
  projectsError?: boolean;
}) {
  const at = email.lastIndexOf("@");

  return (
    <aside className={styles.rail} aria-label="Workspace">
      <Link href="/dashboard" className={styles.brand} aria-label="Catcus dashboard">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/dashboard/sidebar-wordmark.svg"
          alt=""
          aria-hidden="true"
          width={250}
          height={72}
          decoding="async"
          className={styles.wordmark}
        />
      </Link>

      <div className={styles.switcher}>
        <ProjectSwitcher projects={projects} error={projectsError} />
      </div>

      <nav className={styles.nav} aria-label="Workspace">
        <Link
          href="/dashboard"
          className={`${styles.navItem} ${
            active === "overview" ? styles.navItemActive : ""
          }`}
          aria-current={active === "overview" ? "page" : undefined}
        >
          Overview
        </Link>
        <Link
          href="/projects"
          className={`${styles.navItem} ${
            active === "projects" ? styles.navItemActive : ""
          }`}
          aria-current={active === "projects" ? "page" : undefined}
        >
          Projects
        </Link>
      </nav>

      <div className={styles.identity}>
        <span className={styles.avatar} aria-hidden="true">
          {initialsFor(name, email)}
        </span>
        <span className={styles.name} dir="auto">
          {name}
        </span>
        <span className={styles.email} dir="auto">
          {at > 0 ? (
            <>
              {email.slice(0, at)}
              <wbr />
              {email.slice(at)}
            </>
          ) : (
            email
          )}
        </span>
      </div>

      <LogoutButton />
    </aside>
  );
}
