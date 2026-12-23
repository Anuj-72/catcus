"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/lib/auth/actions";
import styles from "./LogoutButton.module.css";

function LogoutSubmit() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={styles.button}
      disabled={pending}
      aria-busy={pending}
    >
      Log out
    </button>
  );
}

/** Logout is a plain form + Server Action, so it works without client JS. */
export function LogoutButton() {
  return (
    <form action={logoutAction} className={styles.form}>
      <LogoutSubmit />
    </form>
  );
}
