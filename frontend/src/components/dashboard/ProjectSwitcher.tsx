"use client";

import { usePathname, useRouter } from "next/navigation";
import type { Project } from "@/lib/projects/data";
import styles from "./ProjectSwitcher.module.css";

/**
 * Native select so it works with keyboard, screen readers and touch. The
 * dashboard stays cross-project; picking a project opens its detail page.
 */
export function ProjectSwitcher({
  projects,
  error = false,
}: {
  projects: Project[];
  error?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const current = pathname.match(/^\/projects\/(\d+)/)?.[1] ?? "";

  if (error) {
    return (
      <p className={styles.empty} role="alert">
        Could not load projects
      </p>
    );
  }

  if (projects.length === 0) {
    return (
      <p className={styles.empty} aria-label="Project switcher">
        No projects yet
      </p>
    );
  }

  return (
    <div className={styles.wrap}>
      <select
        className={styles.select}
        aria-label="Switch project"
        value={current}
        onChange={(event) => {
          if (event.target.value) {
            router.push(`/projects/${event.target.value}`);
          }
        }}
      >
        <option value="">Switch project</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name} ({project.role === "admin" ? "Admin" : "Team Member"})
          </option>
        ))}
      </select>
      <span className={styles.chevron} aria-hidden="true" />
    </div>
  );
}
