import { initialsFor } from "@/lib/auth/user";
import styles from "./Sidebar.module.css";

/**
 * Sidebar `199:128`: 300x1004, left corners rounded 20, filled with the shared
 * green texture. A 250-wide column centres in its 252 content box, so every
 * child starts at x 25 (abs 35).
 */
export function Sidebar({ name, email }: { name: string; email: string }) {
  return (
    <aside className={styles.sidebar}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/dashboard/sidebar-wordmark.svg"
        alt=""
        aria-hidden="true"
        className={styles.wordmark}
      />

      {/* Overview is the only v1 destination; the demo's other rows are gone. */}
      <nav className={styles.nav} aria-label="Workspace">
        <span
          className={`${styles.navItem} ${styles.navItemActive}`}
          aria-current="page"
        >
          Overview
        </span>
      </nav>

      {/* `215:279`: pinned to the sidebar's bottom edge, the signed-in name and
          address on the left and their initials on the right. */}
      <div className={styles.identity}>
        <div className={styles.who}>
          <span className={styles.name}>{name}</span>
          <span className={styles.email}>{email}</span>
        </div>
        <span className={styles.avatar} aria-hidden="true">
          {initialsFor(name, email)}
        </span>
      </div>
    </aside>
  );
}