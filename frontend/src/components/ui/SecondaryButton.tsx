import styles from "./SecondaryButton.module.css";

export function SecondaryButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" className={styles.button} {...props}>
      {children}
    </button>
  );
}
