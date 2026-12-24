"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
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
  const [pending, startTransition] = useTransition();
  /* Shows the picked project while the route transition runs and falls back to
     the routed project automatically when the transition settles. */
  const [shown, setShown] = useOptimistic(current);

  const selected = projects.find((project) => String(project.id) === current);
  const selectedLabel = selected
    ? `${selected.name} (${selected.role === "admin" ? "Admin" : "Team Member"})`
    : "Switch project";

  if (error) {
    return (
      <div className={styles.emptyBlock}>
        <p className={styles.empty} role="alert">
          Could not load projects
        </p>
        <button
          type="button"
          className={styles.retry}
          onClick={() => router.refresh()}
        >
          Try again
        </button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className={styles.emptyBlock} aria-label="Project switcher">
        <p className={styles.empty}>No projects yet</p>
        <Link href="/projects" className={styles.emptyLink}>
          Create one
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <select
        className={styles.select}
        aria-label="Switch project"
        title={selectedLabel}
        value={shown}
        disabled={pending}
        aria-busy={pending}
        onChange={(event) => {
          const next = event.target.value;
          if (!next || next === current) return;
          startTransition(() => {
            setShown(next);
            router.push(`/projects/${next}`);
          });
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
