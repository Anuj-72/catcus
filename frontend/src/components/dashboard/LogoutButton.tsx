import { logoutAction } from "@/lib/auth/actions";
import styles from "./LogoutButton.module.css";

/** Logout is a plain form + Server Action, so it works without client JS. */
export function LogoutButton() {
  return (
    <form action={logoutAction} className={styles.form}>
      <button type="submit" className={styles.button}>
        Log out
      </button>
    </form>
  );
}
