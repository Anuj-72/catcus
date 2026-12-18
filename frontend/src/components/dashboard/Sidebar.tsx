import Link from "next/link";
import { initialsFor } from "@/lib/auth/user";
import type { WorkspaceSection } from "./Workspace";
import styles from "./Sidebar.module.css";

/**
 * Sidebar `199:128`: 300x1004, left corners rounded 20, filled with the shared
 * green texture. A 250-wide column centres in its 252 content box, so every
 * child starts at x 25 (abs 35).
 */
export function Sidebar({
  name,
  email,
  active,
}: {
  name: string;
  email: string;
  active: WorkspaceSection;
}) {
  return (
    <aside className={styles.sidebar}>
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

      {/* `215:279`: pinned to the sidebar's bottom edge, the signed-in name and
          address on the left and their initials on the right. */}
      <div className={styles.identity}>
        <span className={styles.avatar} aria-hidden="true">
          {initialsFor(name, email)}
        </span>
        <div className={styles.who}>
          <span className={styles.name}>{name}</span>
          <span className={styles.email}>{email}</span>
        </div>
      </div>
    </aside>
  );
}