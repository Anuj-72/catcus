import styles from "./FormError.module.css";

/** Inline validation message for the management forms. */
export function FormError({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <p id={id} role="alert" className={styles.error}>
      {children}
    </p>
  );
}
