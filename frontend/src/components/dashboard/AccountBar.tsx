import { LogoutButton } from "./LogoutButton";
import styles from "./AccountBar.module.css";

/** Top bar `196:143`: the workspace breadcrumb and the account actions. */
export function AccountBar() {
  return (
    <header className={styles.bar}>
      <p className={styles.workspace}>Workspace / Overview</p>

      <div className={styles.actions}>
        <p className={styles.account}>Personal account</p>
        <LogoutButton />
      </div>
    </header>
  );
}