import { PROJECTS_NOTE, type Project } from "@/lib/dashboard/data";
import styles from "./ProjectTable.module.css";

/**
 * Project list `199:181`: 681x352, 1px #B8B8B8, radius 6. A 679x350 column of a
 * 50px header row, three 85px project rows and a 45px note.
 *
 * The columns are tabular, so the rows carry explicit table roles rather than
 * being plain boxes (Figma gives no guidance; DEVIATIONS.md).
 */
export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
    <div className={styles.list}>
      <div className={styles.table} role="table" aria-label="Projects">
        <div className={styles.head} role="row">
          <span className={styles.colProject} role="columnheader">
            PROJECT
          </span>
          <span className={styles.colStatus} role="columnheader">
            STATUS
          </span>
          <span className={styles.colUpdated} role="columnheader">
            LAST UPDATED
          </span>
        </div>

        {projects.map((project) => (
          <div key={project.name} className={styles.row} role="row">
            <div className={styles.details} role="cell">
              <span className={styles.name}>{project.name}</span>
              <span className={styles.url}>{project.url}</span>
            </div>

            <div className={styles.status} role="cell">
              <span className={styles.badge}>{project.status}</span>
            </div>

            <div className={styles.updated} role="cell">
              {project.updated}
            </div>
          </div>
        ))}
      </div>

      <p className={styles.note}>{PROJECTS_NOTE}</p>
    </div>
  );
}
