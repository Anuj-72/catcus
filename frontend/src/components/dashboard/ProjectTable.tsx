import Link from "next/link";
import type { ProjectSummary } from "@/lib/dashboard/data";
import { formatCount } from "@/lib/format";
import styles from "./ProjectTable.module.css";

/**
 * Project list `199:181`: 681x352, 1px #B8B8B8, radius 6. A 679x350 column of a
 * 50px header row, three 85px project rows and a 45px note.
 *
 * The columns are tabular, so the rows carry explicit table roles rather than
 * being plain boxes (Figma gives no guidance; DEVIATIONS.md).
 */
export function ProjectTable({
  projects,
  total,
}: {
  projects: ProjectSummary[];
  total: number;
}) {
  const note =
    total > projects.length
      ? `Showing ${formatCount(projects.length)} of ${formatCount(total)} projects.`
      : `${formatCount(total)} project${total === 1 ? "" : "s"}.`;

  return (
    <div className={styles.list}>
      <div className={styles.table} role="table" aria-label="Projects">
        <div className={styles.head} role="row">
          <span className={styles.colProject} role="columnheader">
            PROJECT
          </span>
          <span className={styles.colStatus} role="columnheader">
            TASKS
          </span>
          <span className={styles.colUpdated} role="columnheader">
            LAST UPDATED
          </span>
        </div>

        {projects.length === 0 ? (
          <div className={styles.empty} role="row">
            <span role="cell" aria-colspan={3}>
              You are not a member of any project yet.
            </span>
          </div>
        ) : (
          projects.map((project) => (
            <div key={project.id} className={styles.row} role="row">
              <div className={styles.details} role="cell">
                <Link
                  href={`/projects/${project.id}`}
                  className={styles.name}
                  dir="auto"
                >
                  {project.name}
                </Link>
                <span className={styles.description} dir="auto">
                  {project.description}
                </span>
              </div>

              <div className={styles.status} role="cell">
                <span className={styles.badge}>{formatCount(project.taskCount)}</span>
              </div>

              <div className={styles.updated} role="cell">
                {project.updatedLabel}
              </div>
            </div>
          ))
        )}
      </div>

      <p className={styles.note}>{note}</p>
    </div>
  );
}