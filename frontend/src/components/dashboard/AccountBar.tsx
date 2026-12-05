import { ACCOUNT_BAR } from "@/lib/dashboard/data";
import { LogoutButton } from "./LogoutButton";
import styles from "./AccountBar.module.css";

/** Top bar `196:143`: the workspace breadcrumb and the account actions. */
export function AccountBar() {
  return (
    <header className={styles.bar}>
      <p className={styles.workspace}>{ACCOUNT_BAR.workspace}</p>

      <div className={styles.actions}>
        <p className={styles.account}>{ACCOUNT_BAR.account}</p>
        <LogoutButton />
      </div>
    </header>
  );
}
