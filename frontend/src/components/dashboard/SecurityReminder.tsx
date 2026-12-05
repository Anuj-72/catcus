import { REMINDER } from "@/lib/dashboard/data";
import { ActionButton } from "./ActionButton";
import styles from "./SecurityReminder.module.css";

/** Security reminder `199:156`: the closing panel and its Review access CTA. */
export function SecurityReminder() {
  return (
    <section className={styles.reminder}>
      <div className={styles.guidance}>
        <h2 className={styles.title}>{REMINDER.title}</h2>
        <p className={styles.body}>{REMINDER.body}</p>
      </div>

      <ActionButton variant="cream">{REMINDER.action}</ActionButton>
    </section>
  );
}
