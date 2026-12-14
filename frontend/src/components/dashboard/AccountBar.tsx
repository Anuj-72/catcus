import { LogoutButton } from "./LogoutButton";
import styles from "./AccountBar.module.css";

/** Top bar `196:143`: the workspace breadcrumb and the account actions. */
export function AccountBar({ breadcrumb }: { breadcrumb: string }) {
  return (
    <header className={styles.bar}>
      <p className={styles.workspace}>{breadcrumb}</p>

      <div className={styles.actions}>
        <p className={styles.account}>Personal account</p>
        <LogoutButton />
      </div>
    </header>
  );
}