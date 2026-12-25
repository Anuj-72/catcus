import Link from "next/link";
import type { PipelineCounts } from "@/lib/dashboard/data";
import { formatCount } from "@/lib/format";
import { TASK_STATUSES, type TaskStatus } from "@/lib/tasks/data";
import styles from "./PipelineStrip.module.css";

const COUNT_KEY: Record<TaskStatus, keyof PipelineCounts> = {
  "To-Do": "todo",
  "In-Progress": "inProgress",
  "In-Review": "inReview",
  Done: "done",
};

/**
 * Four-segment pipeline strip: To-Do / In-Progress / In-Review / Done with
 * real counts. Each segment is a link that filters the project's task list to
 * that status; `active` marks the status the task list is currently showing.
 */
export function PipelineStrip({
  projectId,
  counts,
  active,
}: {
  projectId: number;
  counts: PipelineCounts;
  active?: TaskStatus;
}) {
  return (
    <nav className={styles.strip} aria-label="Task pipeline">
      {TASK_STATUSES.map((status) => {
        const count = counts[COUNT_KEY[status]];
        const isActive = active === status;
        return (
          <Link
            key={status}
            href={`/projects/${projectId}/tasks?status=${encodeURIComponent(status)}`}
            className={`${styles.seg}${isActive ? ` ${styles.active}` : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <span className={styles.count}>{formatCount(count)}</span>
            <span className={styles.label}>{status}</span>
          </Link>
        );
      })}
    </nav>
  );
}
