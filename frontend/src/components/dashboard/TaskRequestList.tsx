import type { TaskRequestSummary } from "@/lib/dashboard/data";
import { formatCount } from "@/lib/format";
import styles from "./TaskRequestList.module.css";

/**
 * Task request list `199:214`: 330x352, 1px #B8B8B8, radius 6. A 328x350 column
 * of three 102px entries and a 44px footer.
 */
export function TaskRequestList({
  requests,
  total,
}: {
  requests: TaskRequestSummary[];
  total: number;
}) {
  const footer =
    total > requests.length
      ? `Showing ${formatCount(requests.length)} of ${formatCount(total)} task requests.`
      : `${formatCount(total)} task request${total === 1 ? "" : "s"}.`;

  return (
    <div className={styles.list}>
      <ul className={styles.entries}>
        {requests.length === 0 ? (
          <li className={styles.entry}>
            <span className={styles.subject}>
              No task requests in your projects yet.
            </span>
          </li>
        ) : (
          requests.map((request) => (
            <li key={request.id} className={styles.entry}>
              <span className={styles.title} dir="auto">
                {request.title}
              </span>
              <span className={styles.subject} dir="auto">
                {request.projectName}
              </span>
              <span className={styles.time}>
                {request.statusLabel} · {request.dateLabel}
              </span>
            </li>
          ))
        )}
      </ul>

      <p className={styles.footer}>{footer}</p>
    </div>
  );
}