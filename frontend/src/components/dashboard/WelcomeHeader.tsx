import { WELCOME } from "@/lib/dashboard/data";
import { ActionButton } from "./ActionButton";
import styles from "./WelcomeHeader.module.css";

/** Welcome header `199:153`: the headline block and the New project button. */
export function WelcomeHeader() {
  return (
    <section className={styles.header}>
      <div className={styles.message}>
        <h1 className={styles.title}>{WELCOME.title}</h1>
        <p className={styles.body}>{WELCOME.body}</p>
      </div>

      <ActionButton>{WELCOME.action}</ActionButton>
    </section>
  );
}
