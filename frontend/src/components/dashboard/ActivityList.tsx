import { ACTIVITY, ACTIVITY_FOOTER } from "@/lib/dashboard/data";
import styles from "./ActivityList.module.css";

/**
 * Recent activity `199:214`: 330x352, 1px #B8B8B8, radius 6. A 328x350 column of
 * three 102px entries and a 44px footer.
 */
export function ActivityList() {
  return (
    <div className={styles.list}>
      <ul className={styles.entries}>
        {ACTIVITY.map((entry) => (
          <li key={entry.title} className={styles.entry}>
            <span className={styles.title}>{entry.title}</span>
            <span className={styles.subject}>{entry.subject}</span>
            <span className={styles.time}>{entry.time}</span>
          </li>
        ))}
      </ul>

      <p className={styles.footer}>{ACTIVITY_FOOTER}</p>
    </div>
  );
}
