import styles from "./FormError.module.css";

/** Inline validation message for the management forms. */
export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className={styles.error}>
      {children}
    </p>
  );
}
